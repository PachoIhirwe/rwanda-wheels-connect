
import { supabase } from "@/integrations/supabase/client";
import { CarListing } from "@/types/admin";

export const approveRejectCar = async (
  id: string, 
  approve: boolean, 
  note: string = ""
): Promise<any> => {
  console.log(`Processing ${approve ? 'approval' : 'rejection'} for car: ${id}`);
  
  try {
    // Start a transaction using a stored procedure
    const { data: updateData, error: updateError } = await supabase.rpc('begin_transaction');

    try {
      // Update the car status
      const updateCarData = {
        available: approve,
        rejection_note: !approve ? note : null
      };
      
      const { data: carData, error: carError } = await supabase
        .from('cars')
        .update(updateCarData)
        .eq('id', id)
        .select()
        .single();
      
      if (carError) throw carError;

      // Log the approval action
      const { error: logError } = await supabase
        .from('approval_logs')
        .insert({
          entity_type: 'car',
          entity_id: id,
          action: approve ? 'approved' : 'rejected',
          note: note || null,
          admin_id: (await supabase.auth.getUser()).data.user?.id
        });
        
      if (logError) throw logError;

      return carData;
    } catch (error) {
      console.error('Transaction error:', error);
      throw error;
    }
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
