
import { supabase } from "@/integrations/supabase/client";
import { CarListing, Profile } from "@/types/admin";

export const fetchCarListings = async () => {
  console.log("Fetching car listings data with simplified approach...");
  
  try {
    // Step 1: Fetch all cars with a single query
    // Instead of using the profiles:owner_id join which is causing the type error,
    // we'll fetch cars first and then separately fetch owner profiles if needed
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
    
    if (!carsData || carsData.length === 0) {
      console.log("No car listings data returned");
      return [];
    }
    
    console.log(`Fetched ${carsData.length} car listings`, carsData);
    
    // Step 2: Collect all unique owner IDs to fetch their profiles
    const ownerIds = [...new Set(carsData.map(car => car.owner_id))];
    
    // Step 3: Fetch owner profiles for all the cars in a single query
    const { data: ownersData, error: ownersError } = await supabase
      .from('profiles')
      .select('id, first_name, last_name')
      .in('id', ownerIds);
    
    if (ownersError) {
      console.error("Error fetching owner profiles:", ownersError);
      // Continue without owner data rather than failing completely
    }
    
    // Create a map of owner profiles by ID for easy lookup
    const ownerProfilesMap = new Map();
    if (ownersData) {
      ownersData.forEach(profile => {
        ownerProfilesMap.set(profile.id, profile);
      });
    }
    
    // Step 4: Map the data to our expected format
    const formattedListings: CarListing[] = carsData.map(car => {
      // Look up owner profile from our map
      const ownerProfile = ownerProfilesMap.get(car.owner_id);
      
      // Create profile object or null if not found
      const owner: Profile | null = ownerProfile ? {
        first_name: ownerProfile.first_name || '',
        last_name: ownerProfile.last_name || '',
        email: '' // Keep this as an empty string since it's required by the Profile type
      } : null;
      
      return {
        id: car.id,
        make: car.make || '',
        model: car.model || '',
        car: `${car.make || ''} ${car.model || ''}`.trim() || 'Unknown Car',
        owner: owner,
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
      // Just fetch the basic cars data without any joins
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
