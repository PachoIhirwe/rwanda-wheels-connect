
import { supabase } from "@/integrations/supabase/client";
import { CarListing } from "@/types/admin";

export const approveRejectCar = async (
  id: string, 
  approve: boolean, 
  note: string = ""
): Promise<any> => {
  console.log(`Processing ${approve ? 'approval' : 'rejection'} for car: ${id}`);
  
  try {
    // Add a delay to ensure the database connection is ready
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Update the car status
    const updateCarData = {
      available: approve,
      rejection_note: !approve ? note : null
    };
    
    console.log('Updating car with data:', updateCarData);
    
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

    // Log the approval action
    const { error: logError } = await supabase
      .from('approval_logs')
      .insert({
        entity_type: 'car',
        entity_id: id,
        action: approve ? 'approved' : 'rejected',
        note: note || null,
        admin_id: (await supabase.auth.getUser()).data.user?.id || '00000000-0000-0000-0000-000000000000' // Use placeholder if no user found
      });
      
    if (logError) {
      // Log the error but don't fail the entire operation
      console.error('Error logging approval action:', logError);
    } else {
      console.log('Approval action logged successfully');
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
