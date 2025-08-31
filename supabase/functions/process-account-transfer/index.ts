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
            fromAccountId,
            toAccountId,
            amount,
            description
        } = await req.json();

        console.log('Account transfer request:', { fromAccountId, toAccountId, amount });

        // Validate required parameters
        if (!fromAccountId || !toAccountId || !amount) {
            throw new Error('Missing required fields for account transfer');
        }

        if (amount <= 0) {
            throw new Error('Transfer amount must be positive');
        }

        if (fromAccountId === toAccountId) {
            throw new Error('Cannot transfer to the same account');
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

        // Get source account
        const fromAccountResponse = await fetch(`${supabaseUrl}/rest/v1/accounts?id=eq.${fromAccountId}&user_id=eq.${userId}`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey
            }
        });

        if (!fromAccountResponse.ok) {
            throw new Error('Failed to verify source account');
        }

        const fromAccounts = await fromAccountResponse.json();
        if (!fromAccounts || fromAccounts.length === 0) {
            throw new Error('Source account not found or access denied');
        }

        const fromAccount = fromAccounts[0];

        // Get destination account
        const toAccountResponse = await fetch(`${supabaseUrl}/rest/v1/accounts?id=eq.${toAccountId}&user_id=eq.${userId}`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey
            }
        });

        if (!toAccountResponse.ok) {
            throw new Error('Failed to verify destination account');
        }

        const toAccounts = await toAccountResponse.json();
        if (!toAccounts || toAccounts.length === 0) {
            throw new Error('Destination account not found or access denied');
        }

        const toAccount = toAccounts[0];

        // No fees for internal account transfers
        const fees = 0;
        const totalAmount = parseFloat(amount) + fees;

        // Check sufficient balance
        if (fromAccount.balance < totalAmount) {
            throw new Error('Insufficient funds for transfer');
        }

        // Check daily transfer limits
        const today = new Date().toISOString().split('T')[0];
        const dailyLimitResponse = await fetch(`${supabaseUrl}/rest/v1/transactions?user_id=eq.${userId}&from_account_id=eq.${fromAccountId}&created_at=gte.${today}T00:00:00.000Z&transaction_type=eq.account_transfer&status=neq.cancelled&select=amount`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey
            }
        });

        if (dailyLimitResponse.ok) {
            const dailyTransfers = await dailyLimitResponse.json();
            const dailyTotal = dailyTransfers.reduce((sum: number, transfer: any) => sum + Math.abs(parseFloat(transfer.amount)), 0);
            
            if (dailyTotal + parseFloat(amount) > fromAccount.daily_transfer_limit) {
                throw new Error('Daily transfer limit exceeded');
            }
        }

        // Generate confirmation number
        const confirmationNumber = `AT${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

        // Create debit transaction for source account
        const debitTransactionData = {
            user_id: userId,
            from_account_id: fromAccountId,
            to_account_id: toAccountId,
            transaction_type: 'account_transfer',
            amount: -parseFloat(amount),
            currency: 'USD',
            description: description || `Transfer to ${toAccount.account_type} account`,
            reference_number: `${confirmationNumber}-OUT`,
            status: 'completed'
        };

        // Create credit transaction for destination account
        const creditTransactionData = {
            user_id: userId,
            from_account_id: toAccountId,
            to_account_id: fromAccountId,
            transaction_type: 'account_transfer',
            amount: parseFloat(amount),
            currency: 'USD',
            description: description || `Transfer from ${fromAccount.account_type} account`,
            reference_number: `${confirmationNumber}-IN`,
            status: 'completed'
        };

        // Insert both transactions
        const [debitResponse, creditResponse] = await Promise.all([
            fetch(`${supabaseUrl}/rest/v1/transactions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(debitTransactionData)
            }),
            fetch(`${supabaseUrl}/rest/v1/transactions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(creditTransactionData)
            })
        ]);

        if (!debitResponse.ok || !creditResponse.ok) {
            throw new Error('Failed to create transfer transactions');
        }

        const [debitTransaction, creditTransaction] = await Promise.all([
            debitResponse.json(),
            creditResponse.json()
        ]);

        // Update both account balances
        await Promise.all([
            fetch(`${supabaseUrl}/rest/v1/accounts?id=eq.${fromAccountId}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    balance: fromAccount.balance - totalAmount,
                    updated_at: new Date().toISOString()
                })
            }),
            fetch(`${supabaseUrl}/rest/v1/accounts?id=eq.${toAccountId}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    balance: toAccount.balance + parseFloat(amount),
                    updated_at: new Date().toISOString()
                })
            })
        ]);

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
                title: 'Account Transfer Successful',
                message: `Your transfer of $${amount} from ${fromAccount.account_type} to ${toAccount.account_type} account has been completed.`,
                type: 'success',
                metadata: {
                    action: 'account_transfer_completed',
                    amount: parseFloat(amount),
                    currency: 'USD',
                    reference: confirmationNumber,
                    from_account: fromAccount.account_type,
                    to_account: toAccount.account_type
                },
                is_read: false
            })
        });

        console.log('Account transfer processed successfully:', confirmationNumber);

        return new Response(JSON.stringify({
            data: {
                confirmationNumber,
                status: 'completed',
                amount: parseFloat(amount),
                fees,
                totalAmount,
                debitTransactionId: debitTransaction[0].id,
                creditTransactionId: creditTransaction[0].id,
                fromAccount: {
                    id: fromAccount.id,
                    type: fromAccount.account_type,
                    newBalance: fromAccount.balance - totalAmount
                },
                toAccount: {
                    id: toAccount.id,
                    type: toAccount.account_type,
                    newBalance: toAccount.balance + parseFloat(amount)
                },
                message: 'Account transfer completed successfully'
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Account transfer error:', error);

        const errorResponse = {
            error: {
                code: 'ACCOUNT_TRANSFER_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});