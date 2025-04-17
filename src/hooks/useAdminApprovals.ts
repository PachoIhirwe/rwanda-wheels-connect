
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CarListing, BookingRequest, Profile } from "@/types/admin";

export function useCarApprovals() {
  const [pendingCars, setPendingCars] = useState<CarListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPendingCars = async () => {
    setIsLoading(true);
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

      if (error) throw error;
      
      // Transform the data to ensure owner property is properly typed
      const transformedData: CarListing[] = data.map(car => {
        let owner: Profile | null = null;
        
        // Safely check if owner exists and is a valid object
        if (car.owner && 
            typeof car.owner === 'object') {
          // Create a new object with default empty strings for any missing properties
          owner = {
            first_name: car.owner && typeof car.owner === 'object' ? (car.owner.first_name || '') : '',
            last_name: car.owner && typeof car.owner === 'object' ? (car.owner.last_name || '') : '',
            email: car.owner && typeof car.owner === 'object' ? (car.owner.email || '') : ''
          };
        }
          
        return {
          ...car,
          owner,
          image_url: car.image_url || null
        } as CarListing;
      });
      
      setPendingCars(transformedData);
    } catch (error) {
      console.error('Error fetching pending car listings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return { pendingCars, isLoading, fetchPendingCars };
}

export function useBookingApprovals() {
  const [pendingBookings, setPendingBookings] = useState<BookingRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPendingBookings = async () => {
    setIsLoading(true);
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

      if (error) throw error;
      
      // Transform the data to ensure renter property is properly typed
      const transformedData: BookingRequest[] = data.map(booking => {
        let renter: Profile | null = null;
        
        // Safely check if renter exists and is a valid object
        if (booking.renter && 
            typeof booking.renter === 'object') {
          // Create a new object with default empty strings for any missing properties
          renter = {
            first_name: booking.renter && typeof booking.renter === 'object' ? (booking.renter.first_name || '') : '',
            last_name: booking.renter && typeof booking.renter === 'object' ? (booking.renter.last_name || '') : '',
            email: booking.renter && typeof booking.renter === 'object' ? (booking.renter.email || '') : ''
          };
        }
          
        return {
          ...booking,
          renter,
          car: {
            ...booking.car,
            image_url: booking.car?.image_url || null
          }
        } as BookingRequest;
      });
      
      setPendingBookings(transformedData);
    } catch (error) {
      console.error('Error fetching pending bookings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return { pendingBookings, isLoading, fetchPendingBookings };
}
