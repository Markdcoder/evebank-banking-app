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
        const { 
            transferType, 
            amount, 
            currency = 'USD',
            fromAccountId,
            recipientName,
            recipientAddress,
            recipientAccountNumber,
            recipientBankName,
            recipientBankAddress,
            recipientRoutingNumber,
            swiftCode,
            purposeOfPayment,
            additionalMessage
        } = await req.json();

        console.log('Wire transfer request:', { transferType, amount, currency, fromAccountId });

        // Validate required parameters
        if (!transferType || !amount || !fromAccountId || !recipientName || !recipientAccountNumber) {
            throw new Error('Missing required fields for wire transfer');
        }

        if (amount <= 0) {
            throw new Error('Transfer amount must be positive');
        }

        // Validate transfer type
        if (!['domestic', 'international'].includes(transferType)) {
            throw new Error('Invalid transfer type. Must be domestic or international');
        }

        // Additional validation for international transfers
        if (transferType === 'international' && !swiftCode) {
            throw new Error('SWIFT code is required for international transfers');
        }

        // Get environment variables
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Get user from auth header
        const authHeader = req.headers.get('authorization');
        if (!authHeader) {
            throw new Error('Authorization required');
        }

        const token = authHeader.replace('Bearer ', '');
        const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'apikey': serviceRoleKey
            }
        });

        if (!userResponse.ok) {
            throw new Error('Invalid authorization token');
        }

        const userData = await userResponse.json();
        const userId = userData.id;

        // Check account ownership and balance
        const accountResponse = await fetch(`${supabaseUrl}/rest/v1/accounts?id=eq.${fromAccountId}&user_id=eq.${userId}`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey
            }
        });

        if (!accountResponse.ok) {
            throw new Error('Failed to verify account');
        }

        const accounts = await accountResponse.json();
        if (!accounts || accounts.length === 0) {
            throw new Error('Account not found or access denied');
        }

        const account = accounts[0];
        
        // Calculate fees based on transfer type
        let fees = 0;
        if (transferType === 'domestic') {
            fees = amount > 5000 ? 25.00 : 15.00;
        } else {
            fees = amount > 10000 ? 45.00 : 30.00;
        }

        const totalAmount = parseFloat(amount) + fees;

        // Check sufficient balance
        if (account.balance < totalAmount) {
            throw new Error('Insufficient funds for wire transfer including fees');
        }

        // Check daily/monthly limits
        const today = new Date().toISOString().split('T')[0];
        const dailyLimitResponse = await fetch(`${supabaseUrl}/rest/v1/transactions?user_id=eq.${userId}&created_at=gte.${today}T00:00:00.000Z&transaction_type=eq.wire_transfer&status=neq.cancelled&select=amount`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey
            }
        });

        if (dailyLimitResponse.ok) {
            const dailyTransfers = await dailyLimitResponse.json();
            const dailyTotal = dailyTransfers.reduce((sum: number, transfer: any) => sum + parseFloat(transfer.amount), 0);
            
            if (dailyTotal + parseFloat(amount) > account.daily_transfer_limit) {
                throw new Error('Daily transfer limit exceeded');
            }
        }

        // Generate confirmation number
        const confirmationNumber = `WT${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

        // Calculate estimated arrival date
        const estimatedArrival = new Date();
        if (transferType === 'domestic') {
            estimatedArrival.setDate(estimatedArrival.getDate() + 1); // Next business day
        } else {
            estimatedArrival.setDate(estimatedArrival.getDate() + 3); // 3-5 business days for international
        }

        // Create transaction record
        const transactionData = {
            user_id: userId,
            from_account_id: fromAccountId,
            transaction_type: 'wire_transfer',
            amount: parseFloat(amount),
            currency,
            description: `Wire transfer to ${recipientName} - ${recipientBankName}`,
            reference_number: confirmationNumber,
            status: 'completed',
            metadata: {
                transfer_type: transferType,
                recipient_name: recipientName,
                recipient_address: recipientAddress,
                recipient_account_number: recipientAccountNumber,
                recipient_bank_name: recipientBankName,
                recipient_bank_address: recipientBankAddress,
                recipient_routing_number: recipientRoutingNumber,
                swift_code: swiftCode,
                purpose_of_payment: purposeOfPayment,
                additional_message: additionalMessage,
                fees,
                confirmation_number: confirmationNumber,
                estimated_arrival: estimatedArrival.toISOString().split('T')[0]
            }
        };

        // Insert transaction record
        const insertResponse = await fetch(`${supabaseUrl}/rest/v1/transactions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(transactionData)
        });

        if (!insertResponse.ok) {
            const errorText = await insertResponse.text();
            throw new Error(`Failed to create wire transfer: ${errorText}`);
        }

        const transaction = await insertResponse.json();

        // Update account balance
        const updateAccountResponse = await fetch(`${supabaseUrl}/rest/v1/accounts?id=eq.${fromAccountId}`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                balance: account.balance - totalAmount,
                updated_at: new Date().toISOString()
            })
        });

        if (!updateAccountResponse.ok) {
            console.error('Failed to update account balance');
        }

        // Create notification
        await fetch(`${supabaseUrl}/rest/v1/notifications`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_id: userId,
                title: 'Wire Transfer Successful',
                message: `Your wire transfer of ${currency} ${amount} to ${recipientName} has been processed successfully.`,
                type: 'success',
                metadata: {
                    action: 'wire_transfer_completed',
                    amount: parseFloat(amount),
                    currency,
                    reference: confirmationNumber,
                    recipient: recipientName
                },
                is_read: false
            })
        });

        console.log('Wire transfer processed successfully:', confirmationNumber);

        return new Response(JSON.stringify({
            data: {
                transactionId: transaction[0].id,
                confirmationNumber,
                status: 'completed',
                amount: parseFloat(amount),
                fees,
                totalAmount,
                estimatedArrival: estimatedArrival.toISOString().split('T')[0],
                message: 'Wire transfer initiated successfully'
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Wire transfer error:', error);

        const errorResponse = {
            error: {
                code: 'WIRE_TRANSFER_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});