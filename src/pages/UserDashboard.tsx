
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import UserDashboardLayout from "@/components/layout/UserDashboardLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { Car, Plus, Calendar, DollarSign, CalendarDays } from "lucide-react";

interface UserCar {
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

const UserDashboard = () => {
  const { toast } = useToast();
  const { user, userType } = useAuth();
  const [cars, setCars] = useState<UserCar[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCars: 0,
    totalBookings: 0,
    totalRevenue: 0,
    monthlyRevenue: 0
  });
  
  useEffect(() => {
    if (user) {
      fetchUserCars();
      fetchUserStats();
    }
  }, [user]);
  
  const fetchUserCars = async () => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .eq('owner_id', user?.id)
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
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select('*')
        .eq('car_id', 'cars.owner_id');
        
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
  
  const getStatusBadge = (available: boolean | null) => {
    if (available === null) {
      return <Badge variant="outline" className="bg-yellow-50 text-amber-700 hover:bg-yellow-50 absolute top-2 right-2">Pending Approval</Badge>;
    }
    return available === true ? 
      <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50 absolute top-2 right-2">Active</Badge> : 
      <Badge variant="outline" className="bg-red-50 text-red-700 hover:bg-red-50 absolute top-2 right-2">Rejected</Badge>;
  };
  
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const showWelcome = cars.length === 0 && !isLoading;
  
  return (
    <UserDashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Car Owner Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your car listings and bookings
        </p>
      </div>
      
      {!showWelcome && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between py-4">
                <CardTitle className="text-sm font-medium">Total Cars</CardTitle>
                <Car className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalCars}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between py-4">
                <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalBookings}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between py-4">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">RWF {stats.totalRevenue.toLocaleString()}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between py-4">
                <CardTitle className="text-sm font-medium">This Month</CardTitle>
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">RWF {stats.monthlyRevenue.toLocaleString()}</div>
              </CardContent>
            </Card>
          </div>
          
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Your Cars</h2>
            <Button asChild>
              <Link to="/list-your-car" className="flex items-center gap-1">
                <Plus className="h-4 w-4" />
                Add New Car
              </Link>
            </Button>
          </div>
        </>
      )}
      
      {isLoading ? (
        <Card className="mb-10">
          <CardContent className="flex flex-col items-center justify-center py-10">
            <p>Loading your cars...</p>
          </CardContent>
        </Card>
      ) : cars.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 mb-10">
          {cars.map(car => (
            <Card key={car.id} className="overflow-hidden">
              <div className="aspect-video w-full relative">
                <img 
                  src={car.image_url || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1470&auto=format&fit=crop"} 
                  alt={`${car.make} ${car.model}`} 
                  className="w-full h-full object-cover"
                />
                {getStatusBadge(car.available)}
              </div>
              <CardHeader>
                <CardTitle>{car.make} {car.model} {car.year}</CardTitle>
                <CardDescription>RWF {car.price_per_day.toLocaleString()} per day</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p>{car.location}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Updated</p>
                    <p>{new Date(car.updated_at).toLocaleDateString()}</p>
                  </div>
                </div>
                {car.available === false && car.rejection_note && (
                  <div className="mt-2 p-3 bg-red-50 rounded-md border border-red-100">
                    <p className="text-sm font-medium text-red-700 mb-1">Rejection Reason:</p>
                    <p className="text-sm text-red-600">{car.rejection_note}</p>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <div className="flex justify-between w-full">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      toast({
                        title: "Feature coming soon",
                        description: "Car editing will be available soon"
                      });
                    }}
                  >
                    Edit Details
                  </Button>
                  <Button 
                    variant="default"
                    onClick={() => {
                      toast({
                        title: "Feature coming soon",
                        description: "Booking management will be available soon"
                      });
                    }}
                  >
                    View Bookings
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="mb-10">
          <CardContent className="flex flex-col items-center justify-center py-10">
            <div className="rounded-full bg-primary/10 p-3 mb-4">
              <Car className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-medium mb-2">Welcome to Rwanda Wheels!</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Start earning by listing your car on our platform. It's easy to get started.
            </p>
            <div className="space-y-4 mb-6 w-full max-w-md">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-muted p-2">
                  <span className="text-sm font-medium">1</span>
                </div>
                <div>
                  <h4 className="font-medium">List your car</h4>
                  <p className="text-sm text-muted-foreground">
                    Add details about your car, upload photos, and set your rental price.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-muted p-2">
                  <span className="text-sm font-medium">2</span>
                </div>
                <div>
                  <h4 className="font-medium">Receive booking requests</h4>
                  <p className="text-sm text-muted-foreground">
                    Get notified when someone wants to rent your car.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-muted p-2">
                  <span className="text-sm font-medium">3</span>
                </div>
                <div>
                  <h4 className="font-medium">Earn money</h4>
                  <p className="text-sm text-muted-foreground">
                    Get paid for each successful rental.
                  </p>
                </div>
              </div>
            </div>
            <Button asChild size="lg">
              <Link to="/list-your-car">List Your First Car</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </UserDashboardLayout>
  );
};

export default UserDashboard;
