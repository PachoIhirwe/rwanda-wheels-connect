
import { supabase } from "@/integrations/supabase/client";
import { CarListing } from "@/types/admin";

export const approveRejectCar = async (
  id: string, 
  approve: boolean, 
  note: string = ""
) => {
  console.log(`Processing ${approve ? 'approval' : 'rejection'} for car: ${id}`);
  
  try {
    // Create the update data object
    const updateData: { available: boolean; rejection_note?: string | null } = {
      available: approve
    };
    
    if (!approve && note) {
      updateData.rejection_note = note;
    } else if (approve) {
      // Clear any rejection notes when approving
      updateData.rejection_note = null;
    }
    
    // Debug the update operation
    console.log(`Updating car ${id} with data:`, updateData);
    
    const { data, error } = await supabase
      .from('cars')
      .update(updateData)
      .eq('id', id)
      .select();
    
    if (error) {
      console.error(`Error ${approve ? 'approving' : 'rejecting'} car:`, error);
      throw error;
    }
    
    console.log(`Car ${approve ? 'approval' : 'rejection'} response:`, data);
    
    return data;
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
