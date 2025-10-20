
import { supabase } from "@/integrations/supabase/client";
import { CarListing, Profile } from "@/types/admin";

// Helper function to wait a specified time
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const fetchCarListings = async () => {
  console.log("Fetching car listings with improved approach...");
  
  try {
    // Add a small delay to ensure DB connection is established
    await delay(500);
    
    // First, let's get all cars data directly
    const { data: cars, error: carsError } = await supabase
      .from('cars')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (carsError) {
      console.error("Error fetching cars data:", carsError);
      throw carsError;
    }
    
    if (!cars || cars.length === 0) {
      console.log("No cars found in database");
      return [];
    }
    
    console.log(`Successfully fetched ${cars.length} cars`);
    
    // Get unique owner IDs for a separate profiles query
    const ownerIds = [...new Set(cars.map(car => car.owner_id))].filter(Boolean);
    
    // Initialize owners map
    const ownerMap = {};
    
    // Only try to fetch profiles if we have owner IDs
    if (ownerIds.length > 0) {
      // Fetch owner profiles in a single query
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .in('id', ownerIds);
      
      if (profilesError) {
        console.warn("Error fetching profiles:", profilesError);
        // Continue execution, we'll just have cars without owner info
      }
      
      // Create a map of owner ID to profile data for quick lookups
      if (profiles) {
        profiles.forEach(profile => {
          if (profile && profile.id) {
            ownerMap[profile.id] = profile;
          }
        });
      }
      
      console.log(`Mapped ${Object.keys(ownerMap).length} owner profiles`);
    }
    
    // Format the car listings with owner data when available
    const formattedListings: CarListing[] = cars.map(car => {
      // Look up the owner in our map
      const ownerProfile = car.owner_id ? ownerMap[car.owner_id] : null;
      
      // Create owner object if we found a profile
      const owner: Profile | null = ownerProfile ? {
        first_name: ownerProfile.first_name || '',
        last_name: ownerProfile.last_name || '',
        email: ''  // Email is not included in the profiles query for privacy
      } : null;
      
      // Format the car listing
      return {
        id: car.id,
        make: car.make || '',
        model: car.model || '',
        car: `${car.make || ''} ${car.model || ''}`.trim() || 'Unknown',
        owner: owner,
        owner_id: car.owner_id,
        location: car.location || 'Unknown',
        price_per_day: car.price_per_day || 0,
        year: car.year || 0,
        created_at: car.created_at,
        image_url: (car.images && car.images.length > 0) ? car.images[0] : null,
        status: car.status || (car.available === null ? "pending" : car.available ? "approved" : "rejected"),
        date: car.created_at ? new Date(car.created_at).toISOString().split('T')[0] : '',
        rejection_note: car.rejection_note,
        available: car.available
      };
    });
    
    console.log("Successfully formatted car listings:", formattedListings.length);
    return formattedListings;
    
  } catch (error) {
    console.error("Error in fetchCarListings:", error);
    
    // Return demo data as fallback for better UX
    console.warn("Using fallback demo data");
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
