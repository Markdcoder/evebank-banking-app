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
        const { baseCurrency = 'USD', targetCurrencies } = await req.json();

        console.log('Exchange rates request:', { baseCurrency, targetCurrencies });

        // Get environment variables
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        
        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Check cache first - look for recent exchange rates (within last hour)
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
        
        const cacheResponse = await fetch(`${supabaseUrl}/rest/v1/exchange_rates?updated_at=gte.${oneHourAgo}`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey
            }
        });

        let cachedRates = [];
        if (cacheResponse.ok) {
            cachedRates = await cacheResponse.json();
        }

        // If we have recent cached data, return it
        if (cachedRates.length > 0) {
            console.log('Returning cached exchange rates');
            return new Response(JSON.stringify({
                data: {
                    baseCurrency,
                    rates: cachedRates.reduce((acc: any, rate: any) => {
                        acc[rate.target_currency] = rate.exchange_rate;
                        return acc;
                    }, {}),
                    timestamp: cachedRates[0].updated_at,
                    source: 'cache'
                }
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        // Fetch fresh data from external API
        console.log('Fetching fresh exchange rates from API');
        
        // Using ExchangeRate-API (free tier, no API key required)
        const apiUrl = `https://api.exchangerate-api.com/v4/latest/${baseCurrency}`;
        
        const apiResponse = await fetch(apiUrl);
        
        if (!apiResponse.ok) {
            throw new Error(`Exchange rate API error: ${apiResponse.status}`);
        }

        const apiData = await apiResponse.json();
        
        if (!apiData.rates) {
            throw new Error('Invalid API response format');
        }

        // Update cache with fresh data
        const currentTimestamp = new Date().toISOString();
        const ratesToUpdate = [];

        // Prepare rates for database update
        for (const [currency, rate] of Object.entries(apiData.rates)) {
            ratesToUpdate.push({
                base_currency: baseCurrency,
                target_currency: currency,
                exchange_rate: rate,
                updated_at: currentTimestamp
            });
        }

        // Clear old rates for this base currency
        await fetch(`${supabaseUrl}/rest/v1/exchange_rates?base_currency=eq.${baseCurrency}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey
            }
        });

        // Insert fresh rates
        if (ratesToUpdate.length > 0) {
            // Split into chunks to avoid payload size limits
            const chunkSize = 100;
            for (let i = 0; i < ratesToUpdate.length; i += chunkSize) {
                const chunk = ratesToUpdate.slice(i, i + chunkSize);
                
                await fetch(`${supabaseUrl}/rest/v1/exchange_rates`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(chunk)
                });
            }
        }

        // Filter rates if specific currencies requested
        let finalRates = apiData.rates;
        if (targetCurrencies && Array.isArray(targetCurrencies)) {
            finalRates = {};
            for (const currency of targetCurrencies) {
                if (apiData.rates[currency]) {
                    finalRates[currency] = apiData.rates[currency];
                }
            }
        }

        console.log('Exchange rates updated successfully');

        return new Response(JSON.stringify({
            data: {
                baseCurrency,
                rates: finalRates,
                timestamp: currentTimestamp,
                source: 'live',
                rateCount: Object.keys(finalRates).length
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Exchange rates error:', error);

        const errorResponse = {
            error: {
                code: 'EXCHANGE_RATE_ERROR',
                message: error.message || 'Failed to fetch exchange rates'
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});