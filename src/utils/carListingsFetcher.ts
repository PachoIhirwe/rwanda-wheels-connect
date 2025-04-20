
import { supabase } from "@/integrations/supabase/client";
import { CarListing, Profile } from "@/types/admin";

export const fetchCarListings = async () => {
  console.log("Fetching car listings data...");
  
  try {
    const { data: carsData, error: carsError } = await supabase
      .from('cars')
      .select(`
        id, 
        make, 
        model, 
        location, 
        available, 
        created_at,
        owner_id,
        rejection_note,
        price_per_day,
        year
      `);
    
    if (carsError) {
      console.error("Error fetching car listings:", carsError);
      throw carsError;
    }
    
    if (!carsData) {
      console.log("No car listings data returned");
      return [];
    }
    
    console.log(`Fetched ${carsData.length} car listings`, carsData);
    
    const formattedListings: CarListing[] = [];
    
    for (const car of carsData) {
      let ownerProfile: Profile | null = null;
      
      try {
        const { data: ownerData, error: ownerError } = await supabase
          .from('profiles')
          .select('first_name, last_name')
          .eq('id', car.owner_id)
          .single();
        
        if (ownerError) {
          console.error("Error fetching owner details for car", car.id, ":", ownerError);
        } else if (ownerData) {
          ownerProfile = {
            first_name: ownerData.first_name || '',
            last_name: ownerData.last_name || '',
            email: '' // Keep this as an empty string since it's required by the Profile type
          };
        }
      } catch (ownerError) {
        console.error("Exception fetching owner details:", ownerError);
      }
      
      formattedListings.push({
        id: car.id,
        make: car.make || '',
        model: car.model || '',
        car: `${car.make || ''} ${car.model || ''}`.trim() || 'Unknown Car',
        owner: ownerProfile,
        owner_id: car.owner_id,
        location: car.location || 'Unknown',
        price_per_day: car.price_per_day || 0,
        year: car.year || 0,
        created_at: car.created_at,
        image_url: null,
        status: car.available === null ? "pending" : car.available ? "approved" : "rejected",
        date: car.created_at ? new Date(car.created_at).toISOString().split('T')[0] : '',
        rejection_note: car.rejection_note,
        available: car.available
      });
    }
    
    console.log("Processed car listings:", formattedListings.length);
    return formattedListings;
    
  } catch (error) {
    console.error("Error in fetchCarListings:", error);
    // Return empty array instead of throwing to prevent UI from getting stuck in loading state
    return [];
  }
};
