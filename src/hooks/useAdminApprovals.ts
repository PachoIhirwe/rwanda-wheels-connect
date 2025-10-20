
import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CarListing, BookingRequest, Profile } from "@/types/admin";

export function useCarApprovals() {
  const [pendingCars, setPendingCars] = useState<CarListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPendingCars = useCallback(async () => {
    setIsLoading(true);
    console.log("Fetching pending cars...");
    try {
      // Get cars with available=null (pending approval)
      const { data, error } = await supabase
        .from('cars')
        .select(`
          *,
          owner:profiles!cars_owner_id_fkey (
            first_name,
            last_name,
            email
          )
        `)
        .is('available', null)
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Error fetching pending cars:", error);
        throw error;
      }
      
      console.log(`Fetched ${data?.length || 0} pending cars`);
      
      // Transform the data to ensure owner property is properly typed
      const transformedData: CarListing[] = data.map(car => {
        let owner: Profile | null = null;
        
        // Safely check if owner exists and is a valid object
        if (car.owner && 
            typeof car.owner === 'object') {
          // Create a new object with default empty strings for any missing properties
          const ownerData = car.owner as Record<string, any>;
          owner = {
            first_name: ownerData.first_name || '',
            last_name: ownerData.last_name || '',
            email: ownerData.email || ''
          };
        }
          
        return {
          ...car,
          owner,
          image_url: (car.images && car.images.length > 0) ? car.images[0] : null
        } as CarListing;
      });
      
      console.log("Transformed car data:", transformedData);
      setPendingCars(transformedData);
    } catch (error) {
      console.error('Error fetching pending car listings:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { pendingCars, isLoading, fetchPendingCars };
}

export function useBookingApprovals() {
  const [pendingBookings, setPendingBookings] = useState<BookingRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPendingBookings = useCallback(async () => {
    setIsLoading(true);
    console.log("Fetching pending bookings...");
    try {
      // Get bookings with status=pending
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          car:cars (
            make,
            model,
            year,
            image_url
          ),
          renter:profiles!bookings_renter_id_fkey (
            first_name,
            last_name,
            email
          )
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Error fetching pending bookings:", error);
        throw error;
      }
      
      console.log(`Fetched ${data?.length || 0} pending bookings`);
      
      // Transform the data to ensure renter property is properly typed
      const transformedData: BookingRequest[] = data.map(booking => {
        let renter: Profile | null = null;
        
        // Safely check if renter exists and is a valid object
        if (booking.renter && 
            typeof booking.renter === 'object') {
          // Create a new object with default empty strings for any missing properties
          const renterData = booking.renter as Record<string, any>;
          renter = {
            first_name: renterData.first_name || '',
            last_name: renterData.last_name || '',
            email: renterData.email || ''
          };
        }
          
        return {
          ...booking,
          renter,
          car: booking.car || { make: '', model: '', year: 0, image_url: null }
        } as BookingRequest;
      });
      
      console.log("Transformed booking data:", transformedData);
      setPendingBookings(transformedData);
    } catch (error) {
      console.error('Error fetching pending bookings:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { pendingBookings, isLoading, fetchPendingBookings };
}
