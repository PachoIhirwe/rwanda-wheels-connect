
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, Users, CreditCard, BarChart3, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const AdminStats = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCars: 0,
    totalUsers: 0,
    totalRevenue: 0,
    totalBookings: 0,
    carGrowth: 0,
    userGrowth: 0,
    revenueGrowth: 0,
    bookingGrowth: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      // Fetch total cars count
      const { count: carsCount, error: carsError } = await supabase
        .from('cars')
        .select('*', { count: 'exact', head: true });

      if (carsError) throw carsError;

      // Fetch total users count (excluding admins)
      const { count: usersCount, error: usersError } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .neq('user_type', 'admin');

      if (usersError) throw usersError;

      // Fetch bookings data for revenue calculation
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select('total_price');

      if (bookingsError) throw bookingsError;

      // Calculate total revenue
      const totalRevenue = bookingsData.reduce((sum, booking) => sum + (booking.total_price || 0), 0);
      
      // Get total bookings count
      const { count: bookingsCount, error: bookingsCountError } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true });

      if (bookingsCountError) throw bookingsCountError;

      // Set the stats
      setStats({
        totalCars: carsCount || 0,
        totalUsers: usersCount || 0,
        totalRevenue: totalRevenue || 0,
        totalBookings: bookingsCount || 0,
        // For now, set growth metrics to 0
        carGrowth: 0,
        userGrowth: 0,
        revenueGrowth: 0,
        bookingGrowth: 0
      });

    } catch (error) {
      console.error("Error fetching admin stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Total Cars</CardTitle>
          <Car className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalCars}</div>
          <p className="text-xs text-muted-foreground">
            {stats.carGrowth > 0 ? `+${stats.carGrowth} from last month` : "No change from last month"}
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalUsers}</div>
          <p className="text-xs text-muted-foreground">
            {stats.userGrowth > 0 ? `+${stats.userGrowth} from last month` : "No change from last month"}
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Revenue</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">RWF {stats.totalRevenue.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            {stats.revenueGrowth > 0 ? `+${stats.revenueGrowth}% from last month` : "No change from last month"}
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Bookings</CardTitle>
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalBookings}</div>
          <p className="text-xs text-muted-foreground">
            {stats.bookingGrowth > 0 ? `+${stats.bookingGrowth} from last month` : "No change from last month"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminStats;
