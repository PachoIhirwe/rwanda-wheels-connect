
import { useState } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpRight, Plus, Calendar, DollarSign } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";

// Mock data for cars
const userCars = [
  {
    id: 1,
    title: "Toyota RAV4 2022",
    location: "Kigali",
    price: 45000,
    status: "active",
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1470&auto=format&fit=crop",
    bookings: 12,
    revenue: 540000,
    lastUpdated: "2023-03-28",
  },
  {
    id: 2,
    title: "Honda CR-V 2021",
    location: "Kigali",
    price: 40000,
    status: "pending",
    image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?q=80&w=1528&auto=format&fit=crop",
    bookings: 0,
    revenue: 0,
    lastUpdated: "2023-04-08",
  },
];

// Mock data for bookings
const userBookings = [
  {
    id: 1,
    carTitle: "Toyota RAV4 2022",
    renter: "John Doe",
    startDate: "2023-04-15",
    endDate: "2023-04-18",
    status: "upcoming",
    amount: 180000,
    renterPhone: "+250782345678",
  },
  {
    id: 2,
    carTitle: "Toyota RAV4 2022",
    renter: "Sarah Smith",
    startDate: "2023-03-20",
    endDate: "2023-03-23",
    status: "completed",
    amount: 180000,
    renterPhone: "+250789012345",
  },
];

const UserDashboard = () => {
  const { toast } = useToast();
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50">Active</Badge>;
      case "pending":
        return <Badge variant="outline" className="bg-yellow-50 text-amber-700 hover:bg-yellow-50">Pending Approval</Badge>;
      case "upcoming":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 hover:bg-blue-50">Upcoming</Badge>;
      case "completed":
        return <Badge variant="outline" className="bg-muted text-muted-foreground">Completed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  return (
    <UserDashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Car Owner Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your car listings and bookings
        </p>
      </div>
      
      {/* Stats Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between py-4">
            <CardTitle className="text-sm font-medium">Total Cars</CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between py-4">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between py-4">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">RWF 540K</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between py-4">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">RWF 180K</div>
          </CardContent>
        </Card>
      </div>
      
      {/* Quick Actions */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Your Cars</h2>
        <Button asChild>
          <Link to="/list-your-car" className="flex items-center gap-1">
            <Plus className="h-4 w-4" />
            Add New Car
          </Link>
        </Button>
      </div>
      
      {/* Car Listings */}
      {userCars.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 mb-10">
          {userCars.map(car => (
            <Card key={car.id} className="overflow-hidden">
              <div className="aspect-video w-full relative">
                <img 
                  src={car.image} 
                  alt={car.title} 
                  className="w-full h-full object-cover"
                />
                {getStatusBadge(car.status)}
              </div>
              <CardHeader>
                <CardTitle>{car.title}</CardTitle>
                <CardDescription>RWF {car.price.toLocaleString()} per day</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Bookings</p>
                    <p>{car.bookings}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Revenue</p>
                    <p>RWF {car.revenue.toLocaleString()}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Last updated: {car.lastUpdated}
                </p>
              </CardContent>
              <CardFooter>
                <div className="flex justify-between w-full">
                  <Button variant="outline">Edit Details</Button>
                  <Button variant="default">View Bookings</Button>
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
            <h3 className="text-xl font-medium mb-2">No cars listed yet</h3>
            <p className="text-muted-foreground text-center mb-6">
              Start earning by listing your car on our platform
            </p>
            <Button asChild>
              <Link to="/list-your-car">List Your First Car</Link>
            </Button>
          </CardContent>
        </Card>
      )}
      
      <div className="mb-6">
        <h2 className="text-xl font-semibold">Bookings</h2>
      </div>
      
      {/* Bookings Tabs */}
      <Tabs defaultValue="upcoming" className="mb-8">
        <TabsList className="mb-4">
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="current">Current</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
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
              {userBookings.some(booking => booking.status === 'upcoming') ? (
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
                    {userBookings
                      .filter(booking => booking.status === 'upcoming')
                      .map(booking => (
                        <TableRow key={booking.id}>
                          <TableCell>{booking.carTitle}</TableCell>
                          <TableCell>{booking.renter}</TableCell>
                          <TableCell>
                            {booking.startDate} to {booking.endDate}
                          </TableCell>
                          <TableCell>{booking.renterPhone}</TableCell>
                          <TableCell>RWF {booking.amount.toLocaleString()}</TableCell>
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
        
        {/* Current Bookings */}
        <TabsContent value="current">
          <Card>
            <CardHeader>
              <CardTitle>Current Bookings</CardTitle>
              <CardDescription>
                Cars currently being rented
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-muted-foreground">No current bookings</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Past Bookings */}
        <TabsContent value="past">
          <Card>
            <CardHeader>
              <CardTitle>Past Bookings</CardTitle>
              <CardDescription>
                Previous rental history
              </CardDescription>
            </CardHeader>
            <CardContent>
              {userBookings.some(booking => booking.status === 'completed') ? (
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
                    {userBookings
                      .filter(booking => booking.status === 'completed')
                      .map(booking => (
                        <TableRow key={booking.id}>
                          <TableCell>{booking.carTitle}</TableCell>
                          <TableCell>{booking.renter}</TableCell>
                          <TableCell>
                            {booking.startDate} to {booking.endDate}
                          </TableCell>
                          <TableCell>RWF {booking.amount.toLocaleString()}</TableCell>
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

// Additional icons
const Car = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2" />
    <circle cx="6.5" cy="16.5" r="2.5" />
    <circle cx="16.5" cy="16.5" r="2.5" />
  </svg>
);

const CalendarDays = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
    <path d="M8 14h.01" />
    <path d="M12 14h.01" />
    <path d="M16 14h.01" />
    <path d="M8 18h.01" />
    <path d="M12 18h.01" />
    <path d="M16 18h.01" />
  </svg>
);

export default UserDashboard;
