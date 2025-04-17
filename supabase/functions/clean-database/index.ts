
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
    // Create a Supabase client with service role key for full admin access
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    console.log("Starting database cleanup with service role...")
    
    // Delete all car images from storage
    try {
      const { data: storageFiles } = await supabaseClient
        .storage
        .from('car-images')
        .list();
        
      if (storageFiles && storageFiles.length > 0) {
        const filePaths = storageFiles.map(file => file.name);
        await supabaseClient
          .storage
          .from('car-images')
          .remove(filePaths);
          
        console.log(`Deleted ${filePaths.length} files from storage`);
      }
    } catch (storageError) {
      console.warn("Storage cleanup error (non-fatal):", storageError);
    }
    
    // Use executeRaw to execute DELETE queries directly - more reliable than the API
    try {
      // Delete in the right order to respect foreign key constraints
      console.log("Deleting agreement records...");
      let { error: agreementError } = await supabaseClient.rpc('execute_sql', { 
        sql_query: 'DELETE FROM public.agreement_records'
      });
      if (agreementError) console.error("Error deleting agreement records:", agreementError);
      
      console.log("Deleting bookings...");
      let { error: bookingsError } = await supabaseClient.rpc('execute_sql', { 
        sql_query: 'DELETE FROM public.bookings'
      });
      if (bookingsError) console.error("Error deleting bookings:", bookingsError);
      
      console.log("Deleting car images...");
      let { error: carImagesError } = await supabaseClient.rpc('execute_sql', { 
        sql_query: 'DELETE FROM public.car_images'
      });
      if (carImagesError) console.error("Error deleting car images records:", carImagesError);
      
      console.log("Deleting cars...");
      let { error: carsError } = await supabaseClient.rpc('execute_sql', { 
        sql_query: 'DELETE FROM public.cars'
      });
      if (carsError) console.error("Error deleting cars:", carsError);
      
      console.log("Cleaning limited profiles...");
      let { error: limitedProfilesError } = await supabaseClient.rpc('execute_sql', { 
        sql_query: `DELETE FROM public.limited_profiles`
      });
      if (limitedProfilesError) console.warn("Error cleaning limited profiles:", limitedProfilesError);
      
      // Get admin users
      const { data: adminUsers, error: adminError } = await supabaseClient
        .from('profiles')
        .select('id')
        .eq('user_type', 'admin');
      
      if (adminError) console.error("Error fetching admin users:", adminError);
      
      const adminIds = adminUsers?.map(user => user.id) || [];
      console.log("Admin users preserved:", adminIds);
      
      let updateQuery;
      if (adminIds.length > 0) {
        const adminIdsParam = adminIds.map(id => `'${id}'`).join(',');
        updateQuery = `
          UPDATE public.profiles 
          SET user_type = 'renter', id_verified = false, license_verified = false 
          WHERE id NOT IN (${adminIdsParam})
        `;
      } else {
        updateQuery = `
          UPDATE public.profiles 
          SET user_type = 'renter', id_verified = false, license_verified = false
        `;
      }
      
      console.log("Resetting profiles...");
      let { error: profilesError } = await supabaseClient.rpc('execute_sql', { 
        sql_query: updateQuery
      });
      
      if (profilesError) console.error("Error resetting profiles:", profilesError);
      
    } catch (sqlError) {
      console.error("Error executing SQL:", sqlError);
      throw new Error("Database cleanup failed during SQL execution");
    }

    // Success response
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Database cleaned successfully"
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )
  } catch (error) {
    console.error("Error in database cleanup:", error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        },
        status: 500
      }
    )
  }
})
