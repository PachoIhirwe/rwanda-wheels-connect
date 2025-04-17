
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
    
    // Delete all agreement records
    const { error: agreementError } = await supabaseClient
      .from('agreement_records')
      .delete()
      .neq('id', 'x') // Trick to delete all rows
    
    if (agreementError) {
      console.error("Error deleting agreement records:", agreementError)
    } else {
      console.log("All agreement records deleted successfully")
    }
    
    // Delete all bookings
    const { error: bookingsError } = await supabaseClient
      .from('bookings')
      .delete()
      .neq('id', 'x')
    
    if (bookingsError) {
      console.error("Error deleting bookings:", bookingsError)
    } else {
      console.log("All bookings deleted successfully")
    }
    
    // Delete all car images records
    const { error: carImagesError } = await supabaseClient
      .from('car_images')
      .delete()
      .neq('id', 'x')
    
    if (carImagesError) {
      console.error("Error deleting car images:", carImagesError)
    } else {
      console.log("All car images deleted successfully")
    }
    
    // Delete car records
    const { error: carsError } = await supabaseClient
      .from('cars')
      .delete()
      .neq('id', 'x')
    
    if (carsError) {
      console.error("Error deleting cars:", carsError)
    } else {
      console.log("All cars deleted successfully")
    }
    
    // Get admin users
    const { data: adminUsers } = await supabaseClient
      .from('profiles')
      .select('id')
      .eq('user_type', 'admin')
      
    const adminIds = adminUsers?.map(user => user.id) || [];
    
    // Also get the default admin
    const { data: defaultAdmin } = await supabaseClient
      .rpc('is_admin')
      .select()
      
    console.log("Admin users preserved:", adminIds);
    
    // For profiles table, we don't want to delete rows but reset non-admin users
    if (adminIds.length > 0) {
      // Update all non-admin profiles to default state
      const { error: profileUpdateError } = await supabaseClient
        .from('profiles')
        .update({ 
          user_type: 'renter',
          id_verified: false,
          license_verified: false
        })
        .not('id', 'in', `(${adminIds.map(id => `'${id}'`).join(',')})`)
      
      if (profileUpdateError) {
        console.error("Error updating profiles:", profileUpdateError)
      } else {
        console.log("All non-admin profiles reset to default state")
      }
    } else {
      console.log("No admin users found to preserve. Resetting all profiles.")
      
      // Reset all profiles if no admins found
      const { error: profileResetError } = await supabaseClient
        .from('profiles')
        .update({ 
          user_type: 'renter',
          id_verified: false,
          license_verified: false
        })
      
      if (profileResetError) {
        console.error("Error resetting all profiles:", profileResetError)
      }
    }

    // Use RPC for query on views since they need different handling
    try {
      const { error: limitedProfilesError } = await supabaseClient.rpc('clear_limited_profiles')
      
      if (limitedProfilesError) {
        console.log("Error clearing limited profiles via RPC (may not exist):", limitedProfilesError)
        
        // Fallback to direct SQL via stored function
        try {
          // Use REST API direct SQL method as a last resort
          const { error: sqlError } = await supabaseClient
            .from('limited_profiles')
            .delete()
            .neq('id', 'x')
            
          if (sqlError) {
            console.error("Failed fallback for limited_profiles cleanup:", sqlError)
          } else {
            console.log("Limited profiles cleaned with fallback method")
          }
        } catch (e) {
          console.error("Limited profiles final fallback also failed (non-critical):", e)
        }
      } else {
        console.log("Limited profiles cleared successfully via RPC")
      }
    } catch (viewError) {
      console.warn("Error with limited profiles cleanup (non-critical):", viewError)
    }

    // Success response
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Database cleaned successfully",
        adminIds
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
