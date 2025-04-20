
import { supabase } from "@/integrations/supabase/client";
import { CarListing } from "@/types/admin";

export const approveRejectCar = async (
  id: string, 
  approve: boolean, 
  note: string = ""
): Promise<any> => {
  console.log(`Processing ${approve ? 'approval' : 'rejection'} for car: ${id}`);
  
  try {
    // Create update data with both available and status fields
    const updateData = {
      available: approve,
      status: approve ? 'approved' : 'rejected',
      rejection_note: approve ? null : note,
      updated_at: new Date().toISOString()
    };
    
    console.log('Updating car with data:', updateData);
    
    // Direct update with simplified query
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
    
    // Log the action in the approval_logs table
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const adminId = sessionData?.session?.user?.id;
      
      if (adminId) {
        await supabase
          .from('approval_logs')
          .insert({
            entity_type: 'car',
            entity_id: id,
            action: approve ? 'approved' : 'rejected',
            note: note || null,
            admin_id: adminId
          });
      }
    } catch (logError) {
      console.error("Failed to create approval log, but car update succeeded:", logError);
    }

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
          status: approve ? 'approved' : 'rejected',
          available: approve,
          rejection_note: !approve ? note : null
        }
      : listing
  );
};
