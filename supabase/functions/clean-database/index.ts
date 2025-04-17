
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
    // Parse request body
    const requestData = await req.json();
    const preserveSession = requestData.preserveSession === true;
    const adminId = requestData.adminId || null;

    console.log("Starting database cleanup with parameters:", {
      preserveSession,
      adminId
    });
    
    // Create a Supabase client with service role key for full admin access
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    console.log("Starting database cleanup with service role...");
    
    // Delete all car images from storage
    try {
      const { data: storageFiles, error: storageError } = await supabaseClient
        .storage
        .from('car-images')
        .list();
        
      if (storageError) {
        console.warn("Error listing storage files:", storageError);
      } else if (storageFiles && storageFiles.length > 0) {
        const filePaths = storageFiles.map(file => file.name);
        const { error: deleteError } = await supabaseClient
          .storage
          .from('car-images')
          .remove(filePaths);
          
        if (deleteError) {
          console.warn("Error deleting storage files:", deleteError);
        } else {
          console.log(`Deleted ${filePaths.length} files from storage`);
        }
      } else {
        console.log("No files found in storage to delete");
      }
    } catch (storageError) {
      console.warn("Storage cleanup error (non-fatal):", storageError);
    }
    
    // Use direct SQL execution for more reliable database cleanup
    try {
      // IMPORTANT: First get admin users to preserve
      let adminIds = [];
      if (preserveSession && adminId) {
        adminIds.push(adminId);
      } else {
        // Get all admin users
        const { data: adminUsers } = await supabaseClient
          .from('profiles')
          .select('id')
          .eq('user_type', 'admin');
          
        if (adminUsers && adminUsers.length > 0) {
          adminIds = adminUsers.map(user => user.id);
        }
      }
      
      console.log("Admin users to preserve:", adminIds);
      
      // DELETE IN ORDER: agreement_records -> bookings -> car_images -> cars
      
      // 1. Delete agreement_records
      console.log("Deleting agreement records...");
      const { error: agreementError } = await supabaseClient.rpc('execute_sql', { 
        sql_query: 'DELETE FROM public.agreement_records'
      });
      
      if (agreementError) {
        console.error("Error deleting agreement records:", agreementError);
        // Try alternative approach
        await supabaseClient
          .from('agreement_records')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000'); // This will match all rows
      } else {
        console.log("Successfully deleted agreement records");
      }
      
      // 2. Delete bookings
      console.log("Deleting bookings...");
      const { error: bookingsError } = await supabaseClient.rpc('execute_sql', { 
        sql_query: 'DELETE FROM public.bookings'
      });
      
      if (bookingsError) {
        console.error("Error deleting bookings:", bookingsError);
        // Try alternative approach
        await supabaseClient
          .from('bookings')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000');
      } else {
        console.log("Successfully deleted bookings");
      }
      
      // 3. Delete car_images
      console.log("Deleting car images records...");
      const { error: carImagesError } = await supabaseClient.rpc('execute_sql', { 
        sql_query: 'DELETE FROM public.car_images'
      });
      
      if (carImagesError) {
        console.error("Error deleting car images records:", carImagesError);
        // Try alternative approach
        await supabaseClient
          .from('car_images')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000');
      } else {
        console.log("Successfully deleted car image records");
      }
      
      // 4. Delete cars
      console.log("Deleting cars...");
      const { error: carsError } = await supabaseClient.rpc('execute_sql', { 
        sql_query: 'DELETE FROM public.cars'
      });
      
      if (carsError) {
        console.error("Error deleting cars:", carsError);
        // Try alternative approach
        await supabaseClient
          .from('cars')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000');
      } else {
        console.log("Successfully deleted cars");
      }
      
      // 5. Clean limited_profiles views by truncating it
      console.log("Cleaning limited profiles view...");
      try {
        await supabaseClient.rpc('execute_sql', { 
          sql_query: `DELETE FROM public.limited_profiles`
        });
        console.log("Successfully cleaned limited profiles");
      } catch (limitedProfilesError) {
        console.warn("Error cleaning limited profiles:", limitedProfilesError);
        // This is a non-fatal error as limited_profiles is a view
      }
      
      // 6. Reset profiles (except admin)
      console.log("Resetting profiles (except admin users)...");
      let updateQuery;
      
      if (adminIds.length > 0) {
        const adminIdsParam = adminIds.map(id => `'${id}'`).join(',');
        updateQuery = `
          UPDATE public.profiles 
          SET user_type = 'renter', id_verified = false, license_verified = false 
          WHERE id NOT IN (${adminIdsParam})
        `;
      } else {
        // If no admin IDs to preserve, reset all users to 'renter'
        updateQuery = `
          UPDATE public.profiles 
          SET user_type = 'renter', id_verified = false, license_verified = false
        `;
      }
      
      const { error: profilesError } = await supabaseClient.rpc('execute_sql', { 
        sql_query: updateQuery
      });
      
      if (profilesError) {
        console.error("Error resetting profiles:", profilesError);
        // Try alternative approach
        if (adminIds.length > 0) {
          // Use API to update profiles not in admin list
          await supabaseClient
            .from('profiles')
            .update({
              user_type: 'renter',
              id_verified: false,
              license_verified: false
            })
            .not('id', 'in', `(${adminIds.join(',')})`);
        } else {
          // Update all profiles
          await supabaseClient
            .from('profiles')
            .update({
              user_type: 'renter',
              id_verified: false,
              license_verified: false
            });
        }
      } else {
        console.log("Successfully reset profiles");
      }
      
    } catch (sqlError) {
      console.error("Error executing SQL:", sqlError);
      throw new Error("Database cleanup failed during SQL execution");
    }

    // Success response
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Database cleaned successfully",
        preservedAdmin: preserveSession && adminId ? adminId : null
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
