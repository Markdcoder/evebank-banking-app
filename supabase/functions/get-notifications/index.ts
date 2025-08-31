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

        // Parse request parameters
        const { method } = req;
        let requestData = {};
        
        if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
            requestData = await req.json();
        }

        const { action = 'get', notificationId, markAsRead } = requestData;
        const url = new URL(req.url);
        const limit = url.searchParams.get('limit') || '20';
        const unreadOnly = url.searchParams.get('unread_only') === 'true';

        if (action === 'get') {
            // Get notifications for the user
            let query = `user_id=eq.${userId}`;
            
            if (unreadOnly) {
                query += '&is_read=eq.false';
            }

            const notificationsResponse = await fetch(
                `${supabaseUrl}/rest/v1/notifications?${query}&order=created_at.desc&limit=${limit}`,
                {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (!notificationsResponse.ok) {
                throw new Error('Failed to fetch notifications');
            }

            const notifications = await notificationsResponse.json();

            // Get unread count
            const unreadCountResponse = await fetch(
                `${supabaseUrl}/rest/v1/notifications?user_id=eq.${userId}&is_read=eq.false&select=count`,
                {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json',
                        'Prefer': 'count=exact'
                    }
                }
            );

            let unreadCount = 0;
            if (unreadCountResponse.ok) {
                const countHeader = unreadCountResponse.headers.get('content-range');
                if (countHeader) {
                    unreadCount = parseInt(countHeader.split('/')[1]) || 0;
                }
            }

            return new Response(JSON.stringify({
                data: {
                    notifications,
                    unreadCount,
                    totalCount: notifications.length
                }
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });

        } else if (action === 'mark_read' && notificationId) {
            // Mark specific notification as read
            const updateResponse = await fetch(
                `${supabaseUrl}/rest/v1/notifications?id=eq.${notificationId}&user_id=eq.${userId}`,
                {
                    method: 'PATCH',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=representation'
                    },
                    body: JSON.stringify({
                        is_read: true,
                        read_at: new Date().toISOString()
                    })
                }
            );

            if (!updateResponse.ok) {
                throw new Error('Failed to mark notification as read');
            }

            const updatedNotification = await updateResponse.json();

            return new Response(JSON.stringify({
                data: {
                    notification: updatedNotification[0],
                    success: true
                }
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });

        } else if (action === 'mark_all_read') {
            // Mark all notifications as read for the user
            const updateAllResponse = await fetch(
                `${supabaseUrl}/rest/v1/notifications?user_id=eq.${userId}&is_read=eq.false`,
                {
                    method: 'PATCH',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        is_read: true,
                        read_at: new Date().toISOString()
                    })
                }
            );

            if (!updateAllResponse.ok) {
                throw new Error('Failed to mark all notifications as read');
            }

            return new Response(JSON.stringify({
                data: {
                    success: true,
                    message: 'All notifications marked as read'
                }
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });

        } else if (action === 'create') {
            // Create a new notification (internal use)
            const { title, message, type = 'info', metadata = {} } = requestData;

            if (!title || !message) {
                throw new Error('Title and message are required');
            }

            const createResponse = await fetch(`${supabaseUrl}/rest/v1/notifications`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify({
                    user_id: userId,
                    title,
                    message,
                    type,
                    metadata,
                    is_read: false
                })
            });

            if (!createResponse.ok) {
                throw new Error('Failed to create notification');
            }

            const newNotification = await createResponse.json();

            return new Response(JSON.stringify({
                data: {
                    notification: newNotification[0],
                    success: true
                }
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        throw new Error('Invalid action specified');

    } catch (error) {
        console.error('Notifications function error:', error);

        const errorResponse = {
            error: {
                code: 'NOTIFICATIONS_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});