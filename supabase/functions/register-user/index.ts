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
        const { email, password, firstName, lastName } = await req.json();

        console.log('Registration request:', { email, firstName, lastName });

        // Get environment variables
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        
        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Create user with admin privileges (bypass email restrictions)
        const authResponse = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                password: password,
                email_confirm: true,
                user_metadata: {
                    first_name: firstName,
                    last_name: lastName
                }
            })
        });

        if (!authResponse.ok) {
            const error = await authResponse.json();
            throw new Error(error.msg || `Registration failed: ${authResponse.status}`);
        }

        const userData = await authResponse.json();
        const userId = userData.id;

        // Create user profile
        const profileData = {
            user_id: userId,
            first_name: firstName,
            last_name: lastName,
            full_name: `${firstName} ${lastName}`,
            account_status: 'active',
            kyc_status: 'pending',
            email_verified: true,
            phone_verified: false,
            two_factor_enabled: false,
            profile_completion_score: 30
        };

        await fetch(`${supabaseUrl}/rest/v1/user_profiles`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(profileData)
        });

        // Create default accounts
        const accounts = [
            {
                user_id: userId,
                account_type: 'checking',
                account_number: `CHK${Math.random().toString().slice(2, 12)}`,
                balance: 1000.00,
                currency: 'USD',
                status: 'active'
            },
            {
                user_id: userId,
                account_type: 'savings', 
                account_number: `SAV${Math.random().toString().slice(2, 12)}`,
                balance: 5000.00,
                currency: 'USD',
                status: 'active'
            }
        ];

        for (const account of accounts) {
            await fetch(`${supabaseUrl}/rest/v1/accounts`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(account)
            });
        }

        return new Response(JSON.stringify({
            success: true,
            user: {
                id: userId,
                email: email,
                first_name: firstName,
                last_name: lastName
            },
            message: 'Registration successful! You can now log in.'
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 201
        });

    } catch (error) {
        console.error('Registration error:', error);

        return new Response(JSON.stringify({
            error: {
                code: 'REGISTRATION_ERROR',
                message: error.message || 'Registration failed'
            }
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});