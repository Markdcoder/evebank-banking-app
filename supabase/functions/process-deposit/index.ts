Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        // Get authentication token
        const authHeader = req.headers.get('authorization');
        if (!authHeader) {
            throw new Error('No authorization header provided');
        }

        const token = authHeader.replace('Bearer ', '');
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Verify token and get user
        const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'apikey': serviceRoleKey
            }
        });

        if (!userResponse.ok) {
            throw new Error('Invalid authentication token');
        }

        const userData = await userResponse.json();
        const userId = userData.id;

        // Parse request data
        const requestData = await req.json();
        const { action, depositType, amount, currency = 'USD', accountId, routingNumber, accountNumber, checkImage, depositProof, description } = requestData;

        if (action === 'submit') {
            // Validate required fields
            if (!depositType || !amount || !accountId) {
                throw new Error('Deposit type, amount, and account ID are required');
            }

            if (amount <= 0) {
                throw new Error('Deposit amount must be greater than zero');
            }

            // Validate deposit type specific requirements
            if (depositType === 'bank_transfer' && (!routingNumber || !accountNumber)) {
                throw new Error('Routing number and account number are required for bank transfers');
            }

            if (depositType === 'check' && !checkImage) {
                throw new Error('Check image is required for check deposits');
            }

            // Get user's account for validation
            const accountResponse = await fetch(
                `${supabaseUrl}/rest/v1/accounts?id=eq.${accountId}&user_id=eq.${userId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (!accountResponse.ok) {
                throw new Error('Failed to verify account');
            }

            const accounts = await accountResponse.json();
            if (accounts.length === 0) {
                throw new Error('Account not found or access denied');
            }

            const account = accounts[0];

            let proofUrl = null;

            // Handle file uploads (check image or deposit proof)
            const uploadFile = checkImage || depositProof;
            if (uploadFile && uploadFile.startsWith('data:')) {
                try {
                    // Extract base64 data from data URL
                    const base64Data = uploadFile.split(',')[1];
                    const mimeType = uploadFile.split(';')[0].split(':')[1];
                    
                    if (!base64Data) {
                        throw new Error('Invalid file data format');
                    }

                    // Convert base64 to binary
                    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
                    
                    // Generate unique filename
                    const fileExtension = mimeType.split('/')[1];
                    const fileName = `deposit_${userId}_${Date.now()}.${fileExtension}`;

                    // Upload to Supabase Storage
                    const uploadResponse = await fetch(`${supabaseUrl}/storage/v1/object/deposit_proofs/${fileName}`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'Content-Type': mimeType,
                            'x-upsert': 'true'
                        },
                        body: binaryData
                    });

                    if (!uploadResponse.ok) {
                        const errorText = await uploadResponse.text();
                        throw new Error(`File upload failed: ${errorText}`);
                    }

                    // Get public URL
                    proofUrl = `${supabaseUrl}/storage/v1/object/public/deposit_proofs/${fileName}`;
                } catch (uploadError) {
                    console.error('File upload error:', uploadError);
                    throw new Error(`Failed to upload file: ${uploadError.message}`);
                }
            }

            // Generate unique deposit reference
            const depositReference = `DEP-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

            // Create deposit record
            const depositData = {
                user_id: userId,
                account_id: accountId,
                deposit_type: depositType,
                amount: parseFloat(amount),
                currency,
                status: 'pending',
                reference_number: depositReference,
                routing_number: routingNumber || null,
                account_number: accountNumber || null,
                proof_url: proofUrl,
                description: description || null,
                metadata: {
                    original_balance: account.balance,
                    deposit_method: depositType,
                    submission_time: new Date().toISOString()
                }
            };

            const createDepositResponse = await fetch(`${supabaseUrl}/rest/v1/deposits`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(depositData)
            });

            if (!createDepositResponse.ok) {
                const errorText = await createDepositResponse.text();
                throw new Error(`Failed to create deposit record: ${errorText}`);
            }

            const depositRecord = await createDepositResponse.json();
            const deposit = depositRecord[0];

            // For instant deposits (like internal transfers), process immediately
            // For others, keep as pending for manual review
            let finalStatus = 'pending';
            let newBalance = account.balance;

            if (depositType === 'internal' || (depositType === 'bank_transfer' && amount < 10000)) {
                // Auto-approve smaller deposits and internal transfers
                finalStatus = 'completed';
                newBalance = account.balance + parseFloat(amount);

                // Update account balance
                await fetch(
                    `${supabaseUrl}/rest/v1/accounts?id=eq.${accountId}`,
                    {
                        method: 'PATCH',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            balance: newBalance,
                            updated_at: new Date().toISOString()
                        })
                    }
                );

                // Update deposit status
                await fetch(
                    `${supabaseUrl}/rest/v1/deposits?id=eq.${deposit.id}`,
                    {
                        method: 'PATCH',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            status: 'completed',
                            processed_at: new Date().toISOString(),
                            metadata: {
                                ...depositData.metadata,
                                final_balance: newBalance,
                                auto_approved: true
                            }
                        })
                    }
                );

                // Create success notification
                await fetch(`${supabaseUrl}/rest/v1/notifications`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        user_id: userId,
                        title: 'Deposit Successful',
                        message: `Your ${currency} ${amount} deposit has been processed successfully. Reference: ${depositReference}`,
                        type: 'success',
                        metadata: {
                            action: 'deposit_completed',
                            amount: parseFloat(amount),
                            currency,
                            reference: depositReference,
                            new_balance: newBalance
                        },
                        is_read: false
                    })
                });
            } else {
                // Create pending notification
                await fetch(`${supabaseUrl}/rest/v1/notifications`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        user_id: userId,
                        title: 'Deposit Submitted',
                        message: `Your ${currency} ${amount} deposit is being reviewed. Reference: ${depositReference}`,
                        type: 'info',
                        metadata: {
                            action: 'deposit_pending',
                            amount: parseFloat(amount),
                            currency,
                            reference: depositReference
                        },
                        is_read: false
                    })
                });
            }

            return new Response(JSON.stringify({
                data: {
                    deposit: {
                        ...deposit,
                        status: finalStatus
                    },
                    reference: depositReference,
                    status: finalStatus,
                    newBalance: finalStatus === 'completed' ? newBalance : account.balance,
                    message: finalStatus === 'completed' ? 'Deposit processed successfully' : 'Deposit submitted for review',
                    estimatedProcessingTime: finalStatus === 'pending' ? '1-2 business days' : 'Immediate'
                }
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });

        } else if (action === 'get_history') {
            // Get deposit history for user
            const limit = requestData.limit || 20;
            const offset = requestData.offset || 0;

            const historyResponse = await fetch(
                `${supabaseUrl}/rest/v1/deposits?user_id=eq.${userId}&order=created_at.desc&limit=${limit}&offset=${offset}`,
                {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (!historyResponse.ok) {
                throw new Error('Failed to fetch deposit history');
            }

            const deposits = await historyResponse.json();

            return new Response(JSON.stringify({
                data: {
                    deposits,
                    totalCount: deposits.length
                }
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        throw new Error('Invalid action specified');

    } catch (error) {
        console.error('Deposit processing error:', error);

        const errorResponse = {
            error: {
                code: 'DEPOSIT_PROCESSING_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});