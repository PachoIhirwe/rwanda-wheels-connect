
import { supabase } from "@/integrations/supabase/client";
import { CarListing } from "@/types/admin";

export const approveRejectCar = async (
  id: string, 
  approve: boolean, 
  note: string = ""
) => {
  console.log(`Processing ${approve ? 'approval' : 'rejection'} for car: ${id}`);
  
  const updateData: { available: boolean; rejection_note?: string } = {
    available: approve
  };
  
  if (!approve && note) {
    updateData.rejection_note = note;
  }
  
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
          rejection_note: !approve ? note : listing.rejection_note
        }
      : listing
  );
};
