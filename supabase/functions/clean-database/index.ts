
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
    // Create a Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    console.log("Starting database cleanup...")
    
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
    
    // Delete all car images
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
    
    // Get admin user
    const { data: adminUser } = await supabaseClient
      .from('auth.users')
      .select('id')
      .eq('email', 'info@rwandawheels.com')
      .single()
    
    const adminId = adminUser?.id
    
    // Update all profiles except admin to default state
    const { error: profileUpdateError } = await supabaseClient
      .from('profiles')
      .update({ 
        user_type: 'renter',
        id_verified: false,
        license_verified: false
      })
      .neq('id', adminId || 'no-admin')
    
    if (profileUpdateError) {
      console.error("Error updating profiles:", profileUpdateError)
    } else {
      console.log("All profiles reset to default state")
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
        } 
      }
    )
  }
})
