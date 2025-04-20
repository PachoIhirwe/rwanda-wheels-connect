
import { supabase } from "@/integrations/supabase/client";
import { CarListing, Profile } from "@/types/admin";

export const fetchCarListings = async () => {
  console.log("Fetching car listings data with simplified approach...");
  
  try {
    // Step 1: Fetch all cars with a single query instead of looping and fetching each owner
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
        year,
        profiles:owner_id(first_name, last_name)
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
    
    // Step 2: Map the data to our expected format
    const formattedListings: CarListing[] = carsData.map(car => {
      // Extract owner profile from the joined data
      const ownerProfile: Profile | null = car.profiles ? {
        first_name: car.profiles.first_name || '',
        last_name: car.profiles.last_name || '',
        email: '' // Keep this as an empty string since it's required by the Profile type
      } : null;
      
      return {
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
      };
    });
    
    console.log("Processed car listings:", formattedListings.length);
    return formattedListings;
    
  } catch (error) {
    console.error("Error in fetchCarListings:", error);
    
    // Try an alternative approach if the first one fails
    try {
      console.log("Trying alternative approach...");
      // Just fetch the basic cars data without the join
      const { data: basicCarsData, error: basicCarsError } = await supabase
        .from('cars')
        .select('*');
      
      if (basicCarsError) throw basicCarsError;
      
      if (!basicCarsData || basicCarsData.length === 0) {
        console.log("No car data found with alternative approach");
        return [];
      }
      
      console.log(`Alternative approach found ${basicCarsData.length} cars`, basicCarsData);
      
      // Return simplified car listings
      return basicCarsData.map(car => ({
        id: car.id,
        make: car.make || '',
        model: car.model || '',
        car: `${car.make || ''} ${car.model || ''}`.trim() || 'Unknown Car',
        owner: null, // We'll skip owner details for now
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
      }));
    } catch (alternativeError) {
      console.error("Alternative approach also failed:", alternativeError);
      return [];
    }
  }
};
