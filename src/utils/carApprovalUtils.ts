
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
      throw new Error('Authentication required - no active session');
    }
    
    // Add a delay to ensure all auth processes are complete
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Verify the car exists before trying to update it
    const { data: carExists, error: carCheckError } = await supabase
      .from('cars')
      .select('id')
      .eq('id', id)
      .single();
      
    if (carCheckError) {
      console.error('Error checking if car exists:', carCheckError);
      throw new Error(`Car validation error: ${carCheckError.message}`);
    }
    
    if (!carExists) {
      console.error('Car not found with id:', id);
      throw new Error(`Car with ID ${id} not found`);
    }
    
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
      console.error('Error updating car status:', carError);
      throw carError;
    }
    
    console.log('Car status updated successfully:', carData);

    try {
      // Log the approval action
      const { data: userData, error: userError } = await supabase.auth.getUser();
      
      if (userError) {
        console.error('Error getting user for approval log:', userError);
        // Don't throw, just log the error
      }
      
      const adminId = userData?.user?.id || sessionData.session.user.id;
      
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
      } else {
        console.log('Approval action logged successfully');
      }
    } catch (logException) {
      console.error("Failed to create approval log:", logException);
    }

    return carData;
  } catch (error) {
    console.error(`Exception during car ${approve ? 'approval' : 'rejection'}:`, error);
    throw error;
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
