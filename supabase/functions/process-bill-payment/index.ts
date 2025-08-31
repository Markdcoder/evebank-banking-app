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
            payeeName,
            accountNumber,
            amount,
            memo,
            category = 'Bills'
        } = await req.json();

        console.log('Bill payment request:', { fromAccountId, payeeName, amount });

        // Validate required parameters
        if (!fromAccountId || !payeeName || !accountNumber || !amount) {
            throw new Error('Missing required fields for bill payment');
        }

        if (amount <= 0) {
            throw new Error('Payment amount must be positive');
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

        // Calculate fees - standard bill payment fee
        const fees = 0; // No fees for electronic bill payments
        const totalAmount = parseFloat(amount) + fees;

        // Check sufficient balance
        if (account.balance < totalAmount) {
            throw new Error('Insufficient funds for bill payment');
        }

        // Generate confirmation number
        const confirmationNumber = `BP${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

        // Calculate delivery date
        const estimatedDeliveryDate = new Date();
        estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 1); // Next business day

        // Create transaction record
        const transactionData = {
            user_id: userId,
            from_account_id: fromAccountId,
            transaction_type: 'bill_payment',
            amount: parseFloat(amount),
            currency: 'USD',
            description: `Bill payment to ${payeeName}${memo ? ` - ${memo}` : ''}`,
            reference_number: confirmationNumber,
            status: 'completed',
            metadata: {
                payee_name: payeeName,
                payee_account_number: accountNumber,
                confirmation_number: confirmationNumber,
                category,
                memo: memo || '',
                fees,
                estimated_delivery_date: estimatedDeliveryDate.toISOString().split('T')[0]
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
            throw new Error(`Failed to create bill payment: ${errorText}`);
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
                title: 'Bill Payment Successful',
                message: `Your bill payment of $${amount} to ${payeeName} has been processed successfully.`,
                type: 'success',
                metadata: {
                    action: 'bill_payment_completed',
                    amount: parseFloat(amount),
                    currency: 'USD',
                    reference: confirmationNumber,
                    payee: payeeName
                },
                is_read: false
            })
        });

        console.log('Bill payment processed successfully:', confirmationNumber);

        return new Response(JSON.stringify({
            data: {
                transactionId: transaction[0].id,
                confirmationNumber,
                status: 'completed',
                amount: parseFloat(amount),
                fees,
                totalAmount,
                payeeName,
                estimatedDeliveryDate: estimatedDeliveryDate.toISOString().split('T')[0],
                message: 'Bill payment processed successfully'
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Bill payment error:', error);

        const errorResponse = {
            error: {
                code: 'BILL_PAYMENT_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});