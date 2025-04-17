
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
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Verify admin user
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser()

    if (userError || !user) {
      throw new Error('Not authenticated')
    }

    // Check if the user is admin by using the is-admin function
    console.log("Running clean database as:", user.email);
    
    // Use the service role key to verify admin access
    const { data: adminCheck } = await supabaseClient.functions.invoke('is-admin', {
      body: {},
      headers: {
        Authorization: req.headers.get('Authorization')!
      }
    });
    
    if (!adminCheck?.isAdmin) {
      throw new Error('Admin privileges required')
    }

    // Delete data in the following order to respect foreign key constraints
    console.log("Starting database cleaning process")
    
    // Delete agreements
    const { error: agreementError } = await supabaseClient
      .from('agreement_records')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000')  // Dummy condition to delete all
    
    if (agreementError) console.error("Error deleting agreements:", agreementError)
    else console.log("Agreements deleted")
    
    // Delete bookings
    const { error: bookingsError } = await supabaseClient
      .from('bookings')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000')
      
    if (bookingsError) console.error("Error deleting bookings:", bookingsError)
    else console.log("Bookings deleted")
    
    // Delete car images
    const { error: carImagesError } = await supabaseClient
      .from('car_images')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000')
      
    if (carImagesError) console.error("Error deleting car images:", carImagesError)
    else console.log("Car images deleted")
    
    // Delete cars
    const { error: carsError } = await supabaseClient
      .from('cars')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000')
      
    if (carsError) console.error("Error deleting cars:", carsError)
    else console.log("Cars deleted")
    
    // Delete all users except admin
    const { data: usersData, error: usersError } = await supabaseClient.auth.admin
      .listUsers()
    
    if (usersError) {
      console.error("Error listing users:", usersError)
    } else {
      for (const userToDelete of usersData.users) {
        if (userToDelete.email !== 'info@rwandawheels.com') {
          const { error: deleteUserError } = await supabaseClient.auth.admin
            .deleteUser(userToDelete.id)
            
          if (deleteUserError) {
            console.error(`Error deleting user ${userToDelete.id}:`, deleteUserError)
          } else {
            console.log(`User ${userToDelete.id} deleted`)
          }
        } else {
          // Update admin privileges for the main admin user
          await supabaseClient.auth.admin.updateUserById(
            userToDelete.id, 
            {
              user_metadata: { is_admin: true },
              app_metadata: { is_admin: true },
              email_confirm: true
            }
          );
          console.log("Admin privileges reset for:", userToDelete.email);
        }
      }
    }
    
    return new Response(JSON.stringify({ success: true, message: "Database cleaned successfully" }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
