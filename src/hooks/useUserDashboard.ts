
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
  const fetchInProgress = useRef(false);
  const carsFetched = useRef(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalCars: 0,
    totalBookings: 0,
    totalRevenue: 0,
    monthlyRevenue: 0
  });
  
  const fetchUserCars = useCallback(async () => {
    // Prevent multiple concurrent fetches
    if (fetchInProgress.current) {
      console.log("Fetch already in progress, skipping");
      return;
    }

    try {
      // Prevent excessive refreshes
      const now = Date.now();
      if (now - lastFetchTime < 60000 && lastFetchTime > 0 && initialLoadDone.current) {
        console.log("Skipping fetch due to rate limiting");
        return;
      }
      
      if (!user?.id || !session) {
        console.log("No user/session, skipping fetch");
        return;
      }

      // Only show loading on first load, not refreshes
      if (!initialLoadDone.current) {
        setIsLoading(true);
      } else if (isRefreshing) {
        console.log("Already refreshing, skipping duplicate fetch");
        return;
      }
      
      setIsRefreshing(true);
      fetchInProgress.current = true;
      setLastFetchTime(now);
      
      // Add safety timeout to ensure we don't get stuck in loading
      const timeoutId = setTimeout(() => {
        setIsLoading(false);
        setIsRefreshing(false);
        fetchInProgress.current = false;
        initialLoadDone.current = true;
        console.log("Safety timeout triggered for car fetch");
      }, 8000);
      
      console.log("Fetching cars for user:", user.id);
      // Get cars from database with more detailed query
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
        carsFetched.current = true;
        setStats(prev => ({...prev, totalCars: data.length}));
      }
      
      initialLoadDone.current = true;
      
    } catch (error: any) {
      console.error('Error in fetchUserCars:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
      fetchInProgress.current = false;
    }
  }, [user, session, toast, lastFetchTime]);
  
  const fetchUserStats = useCallback(async () => {
    // Prevent fetch if no cars or not initialized yet
    if (!user?.id || !session || !carsFetched.current || cars.length === 0 || !initialLoadDone.current) {
      return;
    }
    
    try {
      // Don't fetch stats too frequently
      const now = Date.now();
      if (now - lastFetchTime < 120000 && lastFetchTime > 0) {
        return;
      }
      
      console.log("Fetching bookings stats for user cars");
      // Fix booking stats query to be more efficient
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
    if (isRefreshing || fetchInProgress.current) {
      console.log("Refresh already in progress, skipping");
      return; // Prevent multiple simultaneous refreshes
    }
    
    console.log("Manual dashboard refresh triggered");
    await fetchUserCars();
    
    // Only fetch stats after cars are loaded
    if (carsFetched.current && cars.length > 0) {
      await fetchUserStats();
    }
  }, [fetchUserCars, fetchUserStats, isRefreshing, cars.length]);
  
  // Initial data load with delayed execution to prevent race conditions
  useEffect(() => {
    let isMounted = true;
    let initialLoadTimer: ReturnType<typeof setTimeout>;
    
    if (user?.id && session && !initialLoadDone.current) {
      // Small delay to allow auth state to fully stabilize
      initialLoadTimer = setTimeout(() => {
        if (isMounted) {
          console.log("Initial dashboard data load");
          fetchUserCars();
        }
      }, 500);
    }
    
    return () => {
      isMounted = false;
      clearTimeout(initialLoadTimer);
    };
  }, [user, session, fetchUserCars]);
  
  // Fetch stats once cars are loaded
  useEffect(() => {
    if (user?.id && session && carsFetched.current && cars.length > 0 && !isRefreshing) {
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
