
import { supabase } from "@/integrations/supabase/client";
import { CarListing } from "@/types/admin";

export const approveRejectCar = async (
  id: string, 
  approve: boolean, 
  note: string = ""
): Promise<any> => {
  console.log(`Processing ${approve ? 'approval' : 'rejection'} for car: ${id}`);
  
  try {
    // Create update data focusing on the available field since it exists
    const updateData = {
      available: approve,
      rejection_note: approve ? null : note,
      updated_at: new Date().toISOString()
    };
    
    console.log('Updating car with data:', updateData);
    
    const { data, error } = await supabase
      .from('cars')
      .update(updateData)
      .eq('id', id)
      .select();
    
    if (error) {
      console.error('Error updating car status:', error);
      throw error;
    }
    
    console.log('Car status updated successfully:', data);
    return data;
  } catch (error: any) {
    console.error(`Exception during car ${approve ? 'approval' : 'rejection'}:`, error);
    throw new Error(`Failed to ${approve ? 'approve' : 'reject'} car: ${error.message || 'Unknown error'}`);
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
          available: approve,
          rejection_note: !approve ? note : null
        }
      : listing
  );
};
