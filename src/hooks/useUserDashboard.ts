
import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/providers/AuthProvider";

export interface UserCar {
  id: string;
  make: string;
  model: string;
  location: string;
  price_per_day: number;
  available: boolean | null;
  image_url: string;
  year: number;
  created_at: string;
  updated_at: string;
  rejection_note?: string;
}

export interface DashboardStats {
  totalCars: number;
  totalBookings: number;
  totalRevenue: number;
  monthlyRevenue: number;
}

export const useUserDashboard = () => {
  const { toast } = useToast();
  const { user, session } = useAuth();
  const [cars, setCars] = useState<UserCar[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const initialLoadDone = useRef(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalCars: 0,
    totalBookings: 0,
    totalRevenue: 0,
    monthlyRevenue: 0
  });
  
  const fetchUserCars = useCallback(async () => {
    try {
      // Prevent excessive refreshes
      const now = Date.now();
      if (now - lastFetchTime < 60000 && lastFetchTime > 0 && initialLoadDone.current) {
        return;
      }
      
      if (!user?.id || !session) {
        return;
      }

      // Only show loading on first load, not refreshes
      if (!initialLoadDone.current) {
        setIsLoading(true);
      }
      
      setIsRefreshing(true);
      setLastFetchTime(now);
      
      // Add timeout to ensure we don't get stuck in loading
      const timeoutId = setTimeout(() => {
        setIsLoading(false);
        setIsRefreshing(false);
        initialLoadDone.current = true;
      }, 8000);
      
      // Get cars from database
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });
        
      clearTimeout(timeoutId);
      
      if (error) {
        console.error('Error fetching user cars:', error);
        toast({
          title: 'Error',
          description: 'Could not fetch your car listings',
          variant: 'destructive',
        });
      } else if (data) {
        console.log('User cars fetched successfully:', data);
        setCars(data);
        setStats(prev => ({...prev, totalCars: data.length}));
      }
      
      initialLoadDone.current = true;
      
    } catch (error: any) {
      console.error('Error in fetchUserCars:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, session, toast, lastFetchTime]);
  
  const fetchUserStats = useCallback(async () => {
    try {
      // Don't proceed if we don't have user, session, or cars
      if (!user?.id || !session || cars.length === 0 || !initialLoadDone.current) {
        return;
      }
      
      // Don't fetch stats too frequently
      const now = Date.now();
      if (now - lastFetchTime < 60000 && lastFetchTime > 0) {
        return;
      }
      
      // Fix booking stats query
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select('*, car:car_id(*)')
        .in('car_id', cars.map(car => car.id));
        
      if (bookingsError) {
        console.error('Error fetching booking stats:', bookingsError);
        return;
      }
      
      if (bookingsData) {
        // Filter to include only bookings for cars owned by the current user
        const userBookings = bookingsData.filter(booking => 
          booking.car && booking.car.owner_id === user.id
        );
        
        const totalBookings = userBookings.length;
        const totalRevenue = userBookings.reduce((sum, booking) => sum + (booking.total_price || 0), 0);
        
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        
        const monthlyRevenue = userBookings
          .filter(booking => {
            const bookingDate = new Date(booking.created_at);
            return bookingDate >= firstDayOfMonth;
          })
          .reduce((sum, booking) => sum + (booking.total_price || 0), 0);
        
        setStats({
          totalCars: cars.length,
          totalBookings,
          totalRevenue,
          monthlyRevenue
        });
      }
    } catch (error: any) {
      console.error('Error in fetchUserStats:', error);
    }
  }, [user, session, cars, lastFetchTime]);
  
  // Add a function to manually refresh data with better debounce
  const refreshDashboardData = useCallback(async () => {
    if (isRefreshing) return; // Prevent multiple simultaneous refreshes
    
    await fetchUserCars();
    // Only fetch stats after cars are loaded
    if (cars.length > 0) {
      await fetchUserStats();
    }
  }, [fetchUserCars, fetchUserStats, isRefreshing, cars.length]);
  
  // Initial data load
  useEffect(() => {
    let isMounted = true;
    
    if (user?.id && session && !initialLoadDone.current) {
      fetchUserCars();
    }
    
    return () => {
      isMounted = false;
    };
  }, [user, session, fetchUserCars]);
  
  // Fetch stats once cars are loaded
  useEffect(() => {
    if (user?.id && session && cars.length > 0 && initialLoadDone.current && !isRefreshing) {
      fetchUserStats();
    }
  }, [user, session, cars.length, fetchUserStats, isRefreshing]);
  
  return {
    cars,
    isLoading,
    stats,
    refreshDashboardData
  };
};
