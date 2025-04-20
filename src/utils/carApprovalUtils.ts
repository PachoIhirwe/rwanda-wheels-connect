
import { supabase } from "@/integrations/supabase/client";
import { CarListing } from "@/types/admin";

export const approveRejectCar = async (
  id: string, 
  approve: boolean, 
  note: string = ""
): Promise<any> => {
  console.log(`Processing ${approve ? 'approval' : 'rejection'} for car: ${id}`);
  
  try {
    // First check if we have an active session
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError) {
      console.error('Session error:', sessionError);
      throw new Error(`Authentication error: ${sessionError.message}`);
    }
    
    if (!sessionData.session) {
      console.error('No active session found');
      
      // Try refreshing the session once
      const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
      
      if (refreshError || !refreshData.session) {
        console.error('Failed to refresh session:', refreshError);
        throw new Error('Authentication required - please sign in again');
      }
      
      console.log('Session refreshed successfully');
    }
    
    // Add a delay to ensure all auth processes are complete
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Get the current user ID for logging purposes
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id || sessionData?.session?.user?.id;
    
    if (!userId) {
      console.error('Unable to determine user ID');
      throw new Error('User identification failed');
    }
    
    // Verify the car exists before trying to update it
    const { data: carExists, error: carCheckError } = await supabase
      .from('cars')
      .select('id, available')
      .eq('id', id)
      .maybeSingle();
      
    if (carCheckError) {
      console.error('Error checking if car exists:', carCheckError);
      throw new Error(`Car validation error: ${carCheckError.message}`);
    }
    
    if (!carExists) {
      console.error('Car not found with id:', id);
      throw new Error(`Car with ID ${id} not found`);
    }
    
    console.log('Found car:', carExists);
    
    // Update the car status with more detailed data
    const updateCarData = {
      available: approve,
      rejection_note: !approve ? note : null,
      updated_at: new Date().toISOString()
    };
    
    console.log('Updating car with data:', updateCarData);
    
    // Use more specific query parameters and error handling
    const { data: carData, error: carError } = await supabase
      .from('cars')
      .update(updateCarData)
      .eq('id', id)
      .select();
    
    if (carError) {
      // Log the full error object for better debugging
      console.error('Error updating car status:', JSON.stringify(carError, null, 2));
      
      if (carError.code === '42501') {
        throw new Error('Permission denied - you may not have admin privileges');
      } else if (carError.code === '23505') {
        throw new Error('Duplicate record error - this update conflicts with existing data');
      } else {
        throw new Error(`Database error: ${carError.message || 'Unknown error'}`);
      }
    }
    
    console.log('Car status updated successfully:', carData);

    try {
      // Log the approval action
      const adminId = userId;
      
      const { error: logError } = await supabase
        .from('approval_logs')
        .insert({
          entity_type: 'car',
          entity_id: id,
          action: approve ? 'approved' : 'rejected',
          note: note || null,
          admin_id: adminId
        });
        
      if (logError) {
        console.error('Error logging approval action:', logError);
        // Don't throw here, just log the error
      } else {
        console.log('Approval action logged successfully');
      }
    } catch (logException) {
      console.error("Failed to create approval log:", logException);
      // Continue anyway - logging failure shouldn't stop the process
    }

    return carData;
  } catch (error: any) {
    // Enhanced error logging for better troubleshooting
    console.error(`Exception during car ${approve ? 'approval' : 'rejection'}:`, error);
    
    // If we have JSON-serializable error info, log that too
    try {
      console.error('Error details:', JSON.stringify(error, null, 2));
    } catch (e) {
      console.error('Error is not JSON serializable');
    }
    
    // Make sure we're always throwing an Error object with a message
    if (error instanceof Error) {
      throw error;
    } else if (typeof error === 'object' && error !== null) {
      throw new Error(error.message || 'Unknown error occurred during car update');
    } else {
      throw new Error('Unknown error occurred during car update');
    }
  }
};

export const updateCarListingStatus = (
  listings: CarListing[],
  carId: string,
  approve: boolean,
  note: string = ""
): CarListing[] => {
  return listings.map(listing => 
    listing.id === carId 
      ? { 
          ...listing, 
          status: approve ? 'approved' : 'rejected',
          available: approve,
          rejection_note: !approve ? note : null
        }
      : listing
  );
};
