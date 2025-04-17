
import { useState, useEffect } from "react";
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
  const { user } = useAuth();
  const [cars, setCars] = useState<UserCar[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalCars: 0,
    totalBookings: 0,
    totalRevenue: 0,
    monthlyRevenue: 0
  });
  
  const fetchUserCars = async () => {
    try {
      setIsLoading(true);
      
      if (!user) return;
      
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });
        
      if (error) {
        console.error('Error fetching user cars:', error);
        toast({
          title: 'Error',
          description: 'Could not fetch your car listings',
          variant: 'destructive',
        });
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
    }
  };
  
  const fetchUserStats = async () => {
    try {
      if (!user) return;
      
      // Fix booking stats query - it was incorrect previously
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select('*')
        .eq('car.owner_id', user.id);
        
      if (bookingsError) {
        console.error('Error fetching booking stats:', bookingsError);
        return;
      }
      
      if (bookingsData) {
        const totalBookings = bookingsData.length;
        const totalRevenue = bookingsData.reduce((sum, booking) => sum + (booking.total_price || 0), 0);
        
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        
        const monthlyRevenue = bookingsData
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
  };
  
  // Add a function to manually refresh data
  const refreshDashboardData = () => {
    fetchUserCars();
    fetchUserStats();
  };
  
  useEffect(() => {
    if (user) {
      fetchUserCars();
    }
  }, [user]);
  
  useEffect(() => {
    if (user && cars.length > 0) {
      fetchUserStats();
    }
  }, [user, cars.length]);
  
  return {
    cars,
    isLoading,
    stats,
    fetchUserCars,
    fetchUserStats,
    refreshDashboardData
  };
};
