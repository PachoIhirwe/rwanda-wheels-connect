
import { useState, useEffect, useCallback } from "react";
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
  const [stats, setStats] = useState<DashboardStats>({
    totalCars: 0,
    totalBookings: 0,
    totalRevenue: 0,
    monthlyRevenue: 0
  });
  
  const fetchUserCars = useCallback(async () => {
    try {
      // Don't refresh if we just did within the last 30 seconds (increased from 10 to prevent excessive refreshes)
      const now = Date.now();
      if (now - lastFetchTime < 30000 && lastFetchTime > 0) {
        return;
      }
      
      setIsLoading(true);
      setIsRefreshing(true);
      setLastFetchTime(now);
      
      if (!user?.id || !session) {
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }
      
      // Add timeout to ensure we don't get stuck in loading
      const timeoutId = setTimeout(() => {
        setIsLoading(false);
        setIsRefreshing(false);
      }, 10000);
      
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
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }
      
      if (data) {
        console.log('User cars:', data);
        setCars(data);
        setStats(prev => ({...prev, totalCars: data.length}));
      }
    } catch (error: any) {
      console.error('Error in fetchUserCars:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, session, toast, lastFetchTime]);
  
  // Modified fetchUserStats to add protection against excessive calls
  const fetchUserStats = useCallback(async () => {
    try {
      // Don't proceed if we don't have user, session, or cars
      if (!user?.id || !session || cars.length === 0) {
        return;
      }
      
      // Don't fetch stats if we just did recently
      const now = Date.now();
      if (now - lastFetchTime < 30000 && lastFetchTime > 0) {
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
  
  // Modify initial data load with more controlled frequency
  useEffect(() => {
    let isMounted = true;
    
    if (user?.id && session && !isRefreshing) {
      fetchUserCars();
    }
    
    return () => {
      isMounted = false;
    };
  }, [user, session, fetchUserCars, isRefreshing]);
  
  // Fetch stats only after cars are loaded and not too frequently
  useEffect(() => {
    if (user?.id && session && cars.length > 0 && !isRefreshing) {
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
