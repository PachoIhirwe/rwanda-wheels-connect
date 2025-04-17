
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
      console.error("CRITICAL: No authorization header provided");
      return new Response(JSON.stringify({ 
        error: 'Authentication Failed', 
        isAdmin: false,
        debug: { 
          reason: 'Auth Error', 
          message: 'Auth session missing!',
          status: 'UNAUTHORIZED' 
        }
      }), {
        status: 200, // Return 200 even for errors to prevent fetch errors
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

    // Comprehensive user retrieval with detailed logging
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser()

    console.log("User Retrieval Debug:", {
      userExists: !!user,
      userEmail: user?.email,
      userError: userError?.message
    });

    if (userError) {
      console.error("CRITICAL: Error getting user", userError);
      return new Response(JSON.stringify({ 
        error: 'Authentication Failed', 
        isAdmin: false,
        debug: { 
          reason: 'Auth Error', 
          message: userError.message,
          status: 'AUTH_ERROR' 
        }
      }), {
        status: 200, // Return 200 for consistency
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    if (!user) {
      console.error("CRITICAL: No authenticated user found");
      return new Response(JSON.stringify({ 
        error: 'Authentication Failed', 
        isAdmin: false,
        debug: { 
          reason: 'No User Found', 
          status: 'NOT_AUTHENTICATED' 
        }
      }), {
        status: 200, // Return 200 for consistency
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Enhanced admin checks
    const isAdminEmail = user.email === 'info@rwandawheels.com';
    const userMetadataAdmin = user.user_metadata?.is_admin === true;
    const appMetadataAdmin = user.app_metadata?.is_admin === true;
    const isAdminDomain = user.email?.endsWith('@rwandawheels.com') || false;
    
    const isAdmin = isAdminEmail || userMetadataAdmin || appMetadataAdmin || isAdminDomain;
    
    console.log(`Comprehensive Admin Check for ${user.email}:`, {
      isAdminEmail,
      userMetadataAdmin,
      appMetadataAdmin,
      isAdminDomain,
      finalAdminStatus: isAdmin
    });
    
    // Ensure admin flags are consistently set for admin users
    if (isAdmin) {
      try {
        // Use the service role client to make admin updates
        const { error: updateError } = await supabaseClient.auth.admin.updateUserById(
          user.id,
          { 
            user_metadata: { 
              ...user.user_metadata, 
              is_admin: true 
            },
            app_metadata: { 
              ...user.app_metadata,
              is_admin: true, 
              role: 'admin' 
            }
          }
        );
        
        if (updateError) {
          console.error("Warning: Failed to update admin metadata:", updateError);
        } else {
          console.log("Successfully updated admin metadata for:", user.email);
        }
      } catch (updateError) {
        console.error("Exception updating admin metadata:", updateError);
      }
    }
    
    // Always return 200 status with appropriate debug info
    return new Response(JSON.stringify({ 
      isAdmin,
      debug: {
        email: user.email,
        checks: {
          emailMatch: isAdminEmail,
          userMetadataAdmin,
          appMetadataAdmin,
          domainMatch: isAdminDomain
        }
      }
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error("CRITICAL EXCEPTION in is-admin function:", error);
    return new Response(JSON.stringify({ 
      error: 'Unexpected Error', 
      isAdmin: false,
      debug: { 
        reason: 'Unexpected Exception', 
        message: error.message,
        status: 'SYSTEM_ERROR' 
      }
    }), {
      status: 200, // Return 200 even for system errors
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
