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
        const { action, profilePicture, firstName, lastName, phone, address, city, state, zipCode, country, dateOfBirth, occupation, preferences } = requestData;

        if (action === 'get') {
            // Get user profile
            const profileResponse = await fetch(
                `${supabaseUrl}/rest/v1/user_profiles?user_id=eq.${userId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (!profileResponse.ok) {
                throw new Error('Failed to fetch user profile');
            }

            const profiles = await profileResponse.json();
            const profile = profiles[0] || null;

            return new Response(JSON.stringify({
                data: {
                    profile,
                    user: userData
                }
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });

        } else if (action === 'update') {
            let profilePictureUrl = null;

            // Handle profile picture upload if provided
            if (profilePicture && profilePicture.startsWith('data:')) {
                try {
                    // Extract base64 data from data URL
                    const base64Data = profilePicture.split(',')[1];
                    const mimeType = profilePicture.split(';')[0].split(':')[1];
                    
                    if (!base64Data) {
                        throw new Error('Invalid image data format');
                    }

                    // Convert base64 to binary
                    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
                    
                    // Generate unique filename
                    const fileExtension = mimeType.split('/')[1];
                    const fileName = `profile_${userId}_${Date.now()}.${fileExtension}`;

                    // Upload to Supabase Storage
                    const uploadResponse = await fetch(`${supabaseUrl}/storage/v1/object/profile_pictures/${fileName}`, {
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
                        throw new Error(`Profile picture upload failed: ${errorText}`);
                    }

                    // Get public URL
                    profilePictureUrl = `${supabaseUrl}/storage/v1/object/public/profile_pictures/${fileName}`;
                } catch (uploadError) {
                    console.error('Profile picture upload error:', uploadError);
                    // Continue without profile picture update
                }
            }

            // Prepare profile data
            const profileData = {
                user_id: userId,
                first_name: firstName,
                last_name: lastName,
                phone,
                address,
                city,
                state,
                zip_code: zipCode,
                country,
                date_of_birth: dateOfBirth,
                occupation,
                preferences: preferences || {},
                updated_at: new Date().toISOString()
            };

            // Add profile picture URL if uploaded
            if (profilePictureUrl) {
                profileData.profile_picture_url = profilePictureUrl;
            }

            // Check if profile exists
            const existingProfileResponse = await fetch(
                `${supabaseUrl}/rest/v1/user_profiles?user_id=eq.${userId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const existingProfiles = await existingProfileResponse.json();
            const profileExists = existingProfiles.length > 0;

            let profileResponse;

            if (profileExists) {
                // Update existing profile
                profileResponse = await fetch(
                    `${supabaseUrl}/rest/v1/user_profiles?user_id=eq.${userId}`,
                    {
                        method: 'PATCH',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json',
                            'Prefer': 'return=representation'
                        },
                        body: JSON.stringify(profileData)
                    }
                );
            } else {
                // Create new profile
                profileResponse = await fetch(`${supabaseUrl}/rest/v1/user_profiles`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=representation'
                    },
                    body: JSON.stringify(profileData)
                });
            }

            if (!profileResponse.ok) {
                const errorText = await profileResponse.text();
                throw new Error(`Failed to update profile: ${errorText}`);
            }

            const updatedProfile = await profileResponse.json();

            // Create notification for profile update
            await fetch(`${supabaseUrl}/rest/v1/notifications`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    user_id: userId,
                    title: 'Profile Updated',
                    message: 'Your profile information has been successfully updated.',
                    type: 'success',
                    metadata: { action: 'profile_update' },
                    is_read: false
                })
            });

            return new Response(JSON.stringify({
                data: {
                    profile: updatedProfile[0],
                    success: true,
                    message: 'Profile updated successfully'
                }
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });

        } else if (action === 'delete_picture') {
            // Delete profile picture
            const profileResponse = await fetch(
                `${supabaseUrl}/rest/v1/user_profiles?user_id=eq.${userId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const profiles = await profileResponse.json();
            const profile = profiles[0];

            if (profile && profile.profile_picture_url) {
                // Extract filename from URL
                const urlParts = profile.profile_picture_url.split('/');
                const fileName = urlParts[urlParts.length - 1];

                // Delete from storage
                await fetch(`${supabaseUrl}/storage/v1/object/profile_pictures/${fileName}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`
                    }
                });

                // Update profile to remove picture URL
                await fetch(
                    `${supabaseUrl}/rest/v1/user_profiles?user_id=eq.${userId}`,
                    {
                        method: 'PATCH',
                        headers: {
                            'Authorization': `Bearer ${serviceRoleKey}`,
                            'apikey': serviceRoleKey,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            profile_picture_url: null,
                            updated_at: new Date().toISOString()
                        })
                    }
                );
            }

            return new Response(JSON.stringify({
                data: {
                    success: true,
                    message: 'Profile picture deleted successfully'
                }
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        throw new Error('Invalid action specified');

    } catch (error) {
        console.error('Profile management error:', error);

        const errorResponse = {
            error: {
                code: 'PROFILE_MANAGEMENT_ERROR',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});