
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
    // Create a Supabase client with the Auth context
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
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
      throw new Error('Not authenticated')
    }
    
    if (!user) {
      console.log("No authenticated user found");
      throw new Error('Not authenticated')
    }

    // Check if the user is the specific admin email OR has the is_admin flag in metadata
    const isAdminEmail = user.email === 'info@rwandawheels.com';
    const isAdminFlag = user.user_metadata?.is_admin === true;
    const isAdmin = isAdminEmail || isAdminFlag;
    
    console.log(`User ${user.email} admin check - Email match: ${isAdminEmail}, Admin flag: ${isAdminFlag}, Final result: ${isAdmin}`);
    
    // Return the result
    return new Response(JSON.stringify({ isAdmin }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error("Error in is-admin function:", error.message);
    return new Response(JSON.stringify({ error: error.message, isAdmin: false }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
