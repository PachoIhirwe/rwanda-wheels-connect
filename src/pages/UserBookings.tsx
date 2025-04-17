
import UserDashboardLayout from "@/components/layout/UserDashboardLayout";
import {
  Card,
  CardContent,
  CardDescription,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";

interface Booking {
  id: string;
  car: {
    make: string;
    model: string;
  };
  renter: {
    first_name: string;
    last_name: string;
    phone: string;
  };
  start_date: string;
  end_date: string;
  status: string;
  total_price: number;
}

const UserBookings = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);
  
  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id,
          start_date,
          end_date,
          total_price,
          status,
          car_id,
          renter_id,
          car:car_id (make, model),
          profiles:renter_id (first_name, last_name, phone)
        `)
        .eq('cars.owner_id', user?.id)
        .order('start_date', { ascending: false });
        
      if (error) {
        console.error('Error fetching bookings:', error);
        toast({
          title: 'Error fetching bookings',
          description: error.message,
          variant: 'destructive',
        });
        return;
      }
      
      if (data) {
        setBookings(data as any);
      }
    } catch (error: any) {
      console.error('Error in fetchBookings:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "upcoming":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 hover:bg-blue-50">Upcoming</Badge>;
      case "current":
        return <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50">Active</Badge>;
      case "completed":
        return <Badge variant="outline" className="bg-muted text-muted-foreground">Completed</Badge>;
      case "cancelled":
        return <Badge variant="outline" className="bg-red-50 text-red-700 hover:bg-red-50">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  // Filter bookings by status
  const upcomingBookings = bookings.filter(b => b.status === 'upcoming');
  const currentBookings = bookings.filter(b => b.status === 'current');
  const pastBookings = bookings.filter(b => b.status === 'completed' || b.status === 'cancelled');
  
  return (
    <UserDashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">My Bookings</h1>
        <p className="text-muted-foreground">
          Manage your car rental bookings
        </p>
      </div>
      
      {/* Bookings Tabs */}
      <Tabs defaultValue="upcoming" className="mb-8">
        <TabsList className="mb-4">
          <TabsTrigger value="upcoming">Upcoming ({upcomingBookings.length})</TabsTrigger>
          <TabsTrigger value="current">Current ({currentBookings.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({pastBookings.length})</TabsTrigger>
        </TabsList>
        
        {/* Upcoming Bookings */}
        <TabsContent value="upcoming">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Bookings</CardTitle>
              <CardDescription>
                Bookings scheduled for the future
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <p>Loading bookings...</p>
                </div>
              ) : upcomingBookings.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Car</TableHead>
                      <TableHead>Renter</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {upcomingBookings.map(booking => (
                      <TableRow key={booking.id}>
                        <TableCell>{`${booking.car.make} ${booking.car.model}`}</TableCell>
                        <TableCell>{`${booking.renter.first_name} ${booking.renter.last_name}`}</TableCell>
                        <TableCell>
                          {booking.start_date} to {booking.end_date}
                        </TableCell>
                        <TableCell>{booking.renter.phone || 'N/A'}</TableCell>
                        <TableCell>RWF {booking.total_price.toLocaleString()}</TableCell>
                        <TableCell>{getStatusBadge(booking.status)}</TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-8 w-8 p-0"
                            onClick={() => {
                              toast({
                                title: "Booking details",
                                description: "This feature is coming soon"
                              });
                            }}
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No upcoming bookings</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Similar structure for Current and Past tabs */}
        <TabsContent value="current">
          <Card>
            <CardHeader>
              <CardTitle>Current Bookings</CardTitle>
              <CardDescription>
                Cars currently being rented
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <p>Loading bookings...</p>
                </div>
              ) : currentBookings.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Car</TableHead>
                      <TableHead>Renter</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentBookings.map(booking => (
                      <TableRow key={booking.id}>
                        <TableCell>{`${booking.car.make} ${booking.car.model}`}</TableCell>
                        <TableCell>{`${booking.renter.first_name} ${booking.renter.last_name}`}</TableCell>
                        <TableCell>
                          {booking.start_date} to {booking.end_date}
                        </TableCell>
                        <TableCell>{booking.renter.phone || 'N/A'}</TableCell>
                        <TableCell>RWF {booking.total_price.toLocaleString()}</TableCell>
                        <TableCell>{getStatusBadge(booking.status)}</TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-8 w-8 p-0"
                            onClick={() => {
                              toast({
                                title: "Booking details",
                                description: "This feature is coming soon"
                              });
                            }}
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No active bookings</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="past">
          <Card>
            <CardHeader>
              <CardTitle>Past Bookings</CardTitle>
              <CardDescription>
                Previous rental history
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <p>Loading bookings...</p>
                </div>
              ) : pastBookings.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Car</TableHead>
                      <TableHead>Renter</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pastBookings.map(booking => (
                      <TableRow key={booking.id}>
                        <TableCell>{`${booking.car.make} ${booking.car.model}`}</TableCell>
                        <TableCell>{`${booking.renter.first_name} ${booking.renter.last_name}`}</TableCell>
                        <TableCell>
                          {booking.start_date} to {booking.end_date}
                        </TableCell>
                        <TableCell>RWF {booking.total_price.toLocaleString()}</TableCell>
                        <TableCell>{getStatusBadge(booking.status)}</TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-8 w-8 p-0"
                            onClick={() => {
                              toast({
                                title: "Booking details",
                                description: "This feature is coming soon"
                              });
                            }}
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No past bookings</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </UserDashboardLayout>
  );
};

export default UserBookings;
