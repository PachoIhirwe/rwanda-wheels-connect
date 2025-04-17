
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
      throw new Error('Not authenticated');
    }
    
    // Create a Supabase client with the Auth context
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        global: {
          headers: { Authorization: authHeader },
        },
      }
    )

    // Get the current user
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser()

    if (userError) {
      console.error("Error getting user:", userError.message);
      return new Response(JSON.stringify({ error: userError.message, isAdmin: false }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    if (!user) {
      console.log("No authenticated user found");
      return new Response(JSON.stringify({ error: 'Not authenticated', isAdmin: false }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Check if the user is the specific admin email OR has the is_admin flag in metadata
    const isAdminEmail = user.email === 'info@rwandawheels.com';
    
    // Check metadata for admin flag - look in both user_metadata and app_metadata
    const isAdminMetadata = user.user_metadata?.is_admin === true || user.app_metadata?.is_admin === true;
    
    // Check email domain as a fallback (for testing)
    const isAdminDomain = user.email?.endsWith('@rwandawheels.com') || false;
    
    const isAdmin = isAdminEmail || isAdminMetadata || isAdminDomain;
    
    console.log(`User ${user.email} admin check:
      - Email match: ${isAdminEmail}
      - Admin flag in metadata: ${isAdminMetadata}
      - Admin domain: ${isAdminDomain}
      - Final result: ${isAdmin}
    `);
    
    // If admin, update user metadata to ensure admin flag is set for future checks
    if (isAdmin && !user.user_metadata?.is_admin) {
      try {
        await supabaseClient.auth.admin.updateUserById(
          user.id,
          { 
            user_metadata: { ...user.user_metadata, is_admin: true },
            app_metadata: { is_admin: true }
          }
        );
        console.log(`Updated user ${user.email} metadata with admin flag`);
      } catch (updateError) {
        console.error("Failed to update user metadata:", updateError);
        // Continue even if update fails
      }
    }
    
    // Return the result with 200 status
    return new Response(JSON.stringify({ isAdmin }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error("Error in is-admin function:", error.message);
    return new Response(JSON.stringify({ error: error.message, isAdmin: false }), {
      status: 401, // Changed to 401 for authentication errors
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
