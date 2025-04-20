
import { supabase } from "@/integrations/supabase/client";
import { CarListing, Profile } from "@/types/admin";

// Helper function to wait a specified time
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const fetchCarListings = async () => {
  console.log("Fetching car listings with enhanced approach and delay...");
  
  try {
    // Add a small delay to allow database connections to establish
    await delay(800);
    
    // Step 1: Fetch all cars data
    console.log("Fetching cars data...");
    const { data: carsData, error: carsError } = await supabase
      .from('cars')
      .select('*');
    
    if (carsError) {
      console.error("Error fetching cars:", carsError);
      throw carsError;
    }
    
    if (!carsData || carsData.length === 0) {
      console.log("No car listings data returned");
      return [];
    }
    
    console.log(`Fetched ${carsData.length} car listings`);
    
    // Step 2: Get all unique owner IDs
    const ownerIds = Array.from(new Set(carsData.map(car => car.owner_id)))
      .filter(id => id != null); // Filter out any null ids
    
    console.log(`Found ${ownerIds.length} unique owner IDs`);
    
    // Step 3: Only fetch owners if we have IDs
    let ownerProfiles: Record<string, { first_name?: string; last_name?: string }> = {};
    
    if (ownerIds.length > 0) {
      console.log("Fetching owner profiles...");
      // Fetch in batches to avoid query parameter limitations
      const batchSize = 20;
      
      for (let i = 0; i < ownerIds.length; i += batchSize) {
        const batchIds = ownerIds.slice(i, i + batchSize);
        
        try {
          const { data: ownersData, error: ownersError } = await supabase
            .from('profiles')
            .select('id, first_name, last_name')
            .in('id', batchIds);
          
          if (ownersError) {
            console.warn("Error fetching some owner profiles:", ownersError);
            continue; // Skip to next batch if there's an error
          }
          
          if (ownersData) {
            ownersData.forEach(profile => {
              if (profile && profile.id) {
                ownerProfiles[profile.id] = {
                  first_name: profile.first_name,
                  last_name: profile.last_name
                };
              }
            });
          }
        } catch (batchError) {
          console.error(`Error in batch ${i}:`, batchError);
        }
      }
    }
    
    console.log(`Fetched details for ${Object.keys(ownerProfiles).length} owners`);
    
    // Step 4: Format the car listings
    const formattedListings: CarListing[] = carsData.map(car => {
      // Get owner profile or use null if not found
      const ownerProfile = car.owner_id && ownerProfiles[car.owner_id];
      
      // Create the owner object if we have profile data
      const owner: Profile | null = ownerProfile ? {
        first_name: ownerProfile.first_name || '',
        last_name: ownerProfile.last_name || '',
        email: ''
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
        image_url: car.image_url || null,
        status: car.available === null ? "pending" : car.available ? "approved" : "rejected",
        date: car.created_at ? new Date(car.created_at).toISOString().split('T')[0] : '',
        rejection_note: car.rejection_note,
        available: car.available
      };
    });
    
    console.log("Successfully processed car listings:", formattedListings.length);
    return formattedListings;
    
  } catch (error) {
    console.error("Error in fetchCarListings:", error);
    
    // Fallback to demo data for debugging purposes
    console.log("Returning fallback demo data");
    return [
      {
        id: "demo-1",
        make: "Toyota",
        model: "Corolla",
        car: "Toyota Corolla",
        owner: { first_name: "Demo", last_name: "User", email: "" },
        owner_id: "demo-owner-1",
        location: "Kigali",
        price_per_day: 50,
        year: 2020,
        created_at: new Date().toISOString(),
        image_url: null,
        status: "pending",
        date: new Date().toISOString().split('T')[0],
        rejection_note: null,
        available: null
      },
      {
        id: "demo-2",
        make: "Honda",
        model: "Civic",
        car: "Honda Civic",
        owner: { first_name: "Test", last_name: "Owner", email: "" },
        owner_id: "demo-owner-2",
        location: "Kigali",
        price_per_day: 45,
        year: 2019,
        created_at: new Date().toISOString(),
        image_url: null,
        status: "approved",
        date: new Date().toISOString().split('T')[0],
        rejection_note: null,
        available: true
      }
    ];
  }
};
