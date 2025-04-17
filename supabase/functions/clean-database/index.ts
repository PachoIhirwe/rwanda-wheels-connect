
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
    const completeReset = requestData.completeReset === true;

    console.log("Starting database cleanup with parameters:", {
      preserveSession,
      adminId,
      completeReset
    });
    
    // Create a Supabase client with service role key for full admin access
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    console.log("Starting complete database reset with service role...");
    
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
        console.log(`Preserving admin with ID: ${adminId}`);
      } else {
        // Get all admin users
        const { data: adminUsers, error: adminError } = await supabaseClient
          .from('profiles')
          .select('id')
          .eq('user_type', 'admin');
          
        if (adminError) {
          console.error("Error getting admin users:", adminError);
        } else if (adminUsers && adminUsers.length > 0) {
          adminIds = adminUsers.map(user => user.id);
          console.log(`Found ${adminIds.length} admin users to preserve`);
        }
      }
      
      console.log("Admin users to preserve:", adminIds);
      
      // DELETE IN ORDER: agreement_records -> bookings -> car_images -> cars

      // 1. Delete agreement_records
      console.log("Deleting agreement records...");
      try {
        const { error: agreementError } = await supabaseClient.rpc('execute_sql', { 
          sql_query: 'DELETE FROM public.agreement_records'
        });
        
        if (agreementError) {
          console.error("Error with RPC, falling back to direct delete for agreement records:", agreementError);
          // Fallback approach
          const { error } = await supabaseClient
            .from('agreement_records')
            .delete()
            .neq('id', '00000000-0000-0000-0000-000000000000'); // This will match all rows
            
          if (error) {
            console.error("Fallback delete also failed for agreement_records:", error);
          } else {
            console.log("Successfully deleted agreement records using fallback method");
          }
        } else {
          console.log("Successfully deleted agreement records");
        }
      } catch (error) {
        console.error("Exception during agreement_records deletion:", error);
      }
      
      // 2. Delete bookings
      console.log("Deleting bookings...");
      try {
        const { error: bookingsError } = await supabaseClient.rpc('execute_sql', { 
          sql_query: 'DELETE FROM public.bookings'
        });
        
        if (bookingsError) {
          console.error("Error with RPC, falling back to direct delete for bookings:", bookingsError);
          // Fallback approach
          const { error } = await supabaseClient
            .from('bookings')
            .delete()
            .neq('id', '00000000-0000-0000-0000-000000000000');
            
          if (error) {
            console.error("Fallback delete also failed for bookings:", error);
          } else {
            console.log("Successfully deleted bookings using fallback method");
          }
        } else {
          console.log("Successfully deleted bookings");
        }
      } catch (error) {
        console.error("Exception during bookings deletion:", error);
      }
      
      // 3. Delete car_images
      console.log("Deleting car images records...");
      try {
        const { error: carImagesError } = await supabaseClient.rpc('execute_sql', { 
          sql_query: 'DELETE FROM public.car_images'
        });
        
        if (carImagesError) {
          console.error("Error with RPC, falling back to direct delete for car_images:", carImagesError);
          // Fallback approach
          const { error } = await supabaseClient
            .from('car_images')
            .delete()
            .neq('id', '00000000-0000-0000-0000-000000000000');
            
          if (error) {
            console.error("Fallback delete also failed for car_images:", error);
          } else {
            console.log("Successfully deleted car images using fallback method");
          }
        } else {
          console.log("Successfully deleted car image records");
        }
      } catch (error) {
        console.error("Exception during car_images deletion:", error);
      }
      
      // 4. Delete cars
      console.log("Deleting cars...");
      try {
        const { error: carsError } = await supabaseClient.rpc('execute_sql', { 
          sql_query: 'DELETE FROM public.cars'
        });
        
        if (carsError) {
          console.error("Error with RPC, falling back to direct delete for cars:", carsError);
          // Fallback approach
          const { error } = await supabaseClient
            .from('cars')
            .delete()
            .neq('id', '00000000-0000-0000-0000-000000000000');
            
          if (error) {
            console.error("Fallback delete also failed for cars:", error);
          } else {
            console.log("Successfully deleted cars using fallback method");
          }
        } else {
          console.log("Successfully deleted cars");
        }
      } catch (error) {
        console.error("Exception during cars deletion:", error);
      }
      
      // 5. Clean limited_profiles views by attempting to delete from it
      console.log("Cleaning limited profiles view...");
      try {
        // This is a view so it might not support DELETE operations directly
        // We'll try multiple approaches silently
        
        // First approach - try RPC
        try {
          await supabaseClient.rpc('execute_sql', { 
            sql_query: `TRUNCATE TABLE public.limited_profiles`
          });
          console.log("Successfully cleaned limited profiles using TRUNCATE");
        } catch {
          // Silently fail and try next approach
          try {
            await supabaseClient.rpc('execute_sql', { 
              sql_query: `DELETE FROM public.limited_profiles`
            });
            console.log("Successfully cleaned limited profiles using DELETE");
          } catch {
            // This is expected since it's a view, not a table
            console.log("Note: limited_profiles is a view, not a table, so DELETE operations may not work");
          }
        }
      } catch (limitedProfilesError) {
        // This is non-fatal as limited_profiles is a view
        console.log("Note: limited_profiles is a view that will be refreshed automatically");
      }
      
      // 6. Handle profiles differently based on completeReset flag
      if (completeReset) {
        console.log("Performing complete reset of all users except admin...");
        // For complete reset, delete all non-admin profiles
        try {
          const adminIdsParam = adminIds.map(id => `'${id}'`).join(',');
          const deleteProfilesQuery = adminIdsParam.length > 0 ? 
            `DELETE FROM public.profiles WHERE id NOT IN (${adminIdsParam})` :
            `DELETE FROM public.profiles`;
          
          console.log("Executing profiles deletion query:", deleteProfilesQuery);
          
          const { error: deleteProfilesError } = await supabaseClient.rpc('execute_sql', { 
            sql_query: deleteProfilesQuery
          });
          
          if (deleteProfilesError) {
            console.error("Error with RPC, falling back to direct delete for profiles:", deleteProfilesError);
            
            // Fallback approach - delete all non-admin profiles
            if (adminIds.length > 0) {
              const { error } = await supabaseClient
                .from('profiles')
                .delete()
                .not('id', 'in', adminIds);
                
              if (error) {
                console.error("Fallback delete also failed for profiles:", error);
              } else {
                console.log("Successfully deleted non-admin profiles using fallback method");
              }
            } else {
              // Delete all profiles if no admins to preserve
              const { error } = await supabaseClient
                .from('profiles')
                .delete();
                
              if (error) {
                console.error("Fallback delete all profiles failed:", error);
              } else {
                console.log("Successfully deleted all profiles using fallback method");
              }
            }
          } else {
            console.log("Successfully deleted non-admin profiles");
          }
        } catch (error) {
          console.error("Exception during profiles deletion:", error);
        }
        
        // Also attempt to delete actual users from auth schema (except admins)
        try {
          console.log("Attempting to delete users from auth schema...");
          
          // Get all non-admin users from auth schema
          const { data: users, error: usersError } = await supabaseClient.auth.admin.listUsers();
          
          if (usersError) {
            console.error("Error listing users:", usersError);
          } else if (users) {
            console.log(`Found ${users.users.length} total users in auth schema`);
            
            // Delete each non-admin user from auth schema
            for (const user of users.users) {
              if (adminIds.includes(user.id)) {
                console.log(`Preserving admin user: ${user.email} (${user.id})`);
                continue;
              }
              
              try {
                console.log(`Deleting user: ${user.email} (${user.id})`);
                const { error: deleteUserError } = await supabaseClient.auth.admin.deleteUser(user.id);
                
                if (deleteUserError) {
                  console.error(`Error deleting user ${user.id}:`, deleteUserError);
                } else {
                  console.log(`Successfully deleted user ${user.id} from auth schema`);
                }
              } catch (deleteError) {
                console.error(`Exception deleting user ${user.id}:`, deleteError);
              }
              
              // Add a small delay to avoid rate limiting
              await new Promise(resolve => setTimeout(resolve, 100));
            }
          }
        } catch (authError) {
          console.warn("Auth cleanup error (non-fatal):", authError);
        }
      } else {
        // Just reset profiles (except admin) to default values
        console.log("Resetting profiles (except admin users)...");
        try {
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
            console.error("Error with RPC, falling back to direct update for profiles:", profilesError);
            
            // Fallback approach
            if (adminIds.length > 0) {
              // Use API to update profiles not in admin list
              const { error } = await supabaseClient
                .from('profiles')
                .update({
                  user_type: 'renter',
                  id_verified: false,
                  license_verified: false
                })
                .not('id', 'in', adminIds);
                
              if (error) {
                console.error("Fallback update also failed for profiles:", error);
              } else {
                console.log("Successfully reset profiles using fallback method");
              }
            } else {
              // Update all profiles
              const { error } = await supabaseClient
                .from('profiles')
                .update({
                  user_type: 'renter',
                  id_verified: false,
                  license_verified: false
                });
                
              if (error) {
                console.error("Fallback update also failed for profiles:", error);
              } else {
                console.log("Successfully reset all profiles using fallback method");
              }
            }
          } else {
            console.log("Successfully reset profiles");
          }
        } catch (error) {
          console.error("Exception during profiles reset:", error);
        }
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
        preservedAdmin: preserveSession && adminId ? adminId : null,
        completeReset: completeReset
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
