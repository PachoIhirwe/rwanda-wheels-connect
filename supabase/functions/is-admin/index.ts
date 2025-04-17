
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  
  try {
    // Parse the authorization header from the request
    const authHeader = req.headers.get('Authorization');
    
    if (!authHeader) {
      console.error("No authorization header provided");
      // Always return 200 status but with isAdmin: false for auth errors
      return new Response(JSON.stringify({ 
        error: 'Not authenticated', 
        isAdmin: false,
        debug: { reason: 'No authorization header' }
      }), {
        status: 200, // Important: return 200 here to avoid edge function non-2XX error
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Create a Supabase client with the Auth context
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        global: {
          headers: { Authorization: authHeader },
        },
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        }
      }
    )

    // Get the current user
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser()

    if (userError) {
      console.error("Error getting user:", userError.message);
      // Return 200 with error details
      return new Response(JSON.stringify({ 
        error: userError.message, 
        isAdmin: false,
        debug: { reason: 'Auth error', message: userError.message }
      }), {
        status: 200, // Important: always return 200
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    if (!user) {
      console.log("No authenticated user found");
      // Return 200 with error details
      return new Response(JSON.stringify({ 
        error: 'Not authenticated', 
        isAdmin: false,
        debug: { reason: 'No user found' }
      }), {
        status: 200, // Important: always return 200
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Check if the user is the admin email
    const isAdminEmail = user.email === 'info@rwandawheels.com';
    
    // Check metadata for admin flag in both locations
    const userMetadataAdmin = user.user_metadata?.is_admin === true;
    const appMetadataAdmin = user.app_metadata?.is_admin === true;
    
    // Check email domain as a fallback
    const isAdminDomain = user.email?.endsWith('@rwandawheels.com') || false;
    
    const isAdmin = isAdminEmail || userMetadataAdmin || appMetadataAdmin || isAdminDomain;
    
    console.log(`User ${user.email} admin check:
      - Email match: ${isAdminEmail}
      - User metadata admin flag: ${userMetadataAdmin}
      - App metadata admin flag: ${appMetadataAdmin}
      - Admin domain: ${isAdminDomain}
      - Final result: ${isAdmin}
    `);
    
    // If admin, update both app_metadata and user_metadata to ensure admin flag is set for future checks
    if (isAdmin) {
      try {
        // Update both user_metadata and app_metadata explicitly using the admin API
        const { error: updateError } = await supabaseClient.auth.admin.updateUserById(
          user.id,
          { 
            user_metadata: { ...user.user_metadata, is_admin: true },
            app_metadata: { is_admin: true }
          }
        );
        
        if (updateError) {
          console.error("Failed to update user metadata:", updateError);
        } else {
          console.log(`Updated user ${user.email} metadata with admin flag`);
        }
      } catch (updateError) {
        console.error("Exception updating user metadata:", updateError);
        // Continue even if update fails
      }
    }
    
    // Always return 200 status with isAdmin flag
    return new Response(JSON.stringify({ 
      isAdmin,
      debug: {
        email: user.email,
        emailMatch: isAdminEmail,
        userMetadataAdmin,
        appMetadataAdmin,
        domainMatch: isAdminDomain
      }
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error("Error in is-admin function:", error.message);
    // Return 200 with error details
    return new Response(JSON.stringify({ 
      error: error.message, 
      isAdmin: false,
      debug: { reason: 'Exception', message: error.message }
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
