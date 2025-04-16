
import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowUpRight, FileDown, Loader2 } from "lucide-react";

interface Booking {
  id: string;
  car: string;
  renter: string;
  startDate: string;
  endDate: string;
  amount: number;
  status: string;
}

const BookingsTab = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  
  useEffect(() => {
    fetchBookings();
  }, []);
  
  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      // First fetch all bookings
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select(`
          id, 
          start_date, 
          end_date, 
          total_price, 
          status,
          car_id,
          renter_id
        `)
        .order('created_at', { ascending: false });
      
      if (bookingsError) throw bookingsError;
      
      // Create an array to hold the formatted bookings
      const formattedBookings: Booking[] = [];
      
      // Process each booking
      for (const booking of bookingsData) {
        // Get car details
        const { data: carData, error: carError } = await supabase
          .from('cars')
          .select('make, model')
          .eq('id', booking.car_id)
          .single();
        
        if (carError) console.error("Error fetching car details:", carError);
        
        // Get renter details
        const { data: renterData, error: renterError } = await supabase
          .from('profiles')
          .select('first_name, last_name')
          .eq('id', booking.renter_id)
          .single();
        
        if (renterError) console.error("Error fetching renter details:", renterError);
        
        formattedBookings.push({
          id: booking.id,
          car: carData ? `${carData.make} ${carData.model}` : 'Unknown',
          renter: renterData ? `${renterData.first_name} ${renterData.last_name}` : 'Unknown',
          startDate: booking.start_date,
          endDate: booking.end_date,
          amount: booking.total_price,
          status: booking.status || 'pending'
        });
      }
      
      setBookings(formattedBookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast({
        title: "Error",
        description: "Failed to fetch bookings",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  // Filter bookings based on search term
  const filteredBookings = bookings.filter(booking => 
    booking.car.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.renter.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-50 text-amber-700 hover:bg-yellow-50">Pending</Badge>;
      case "confirmed":
        return <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50">Confirmed</Badge>;
      case "canceled":
        return <Badge variant="outline" className="bg-red-50 text-red-700 hover:bg-red-50">Canceled</Badge>;
      case "completed":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 hover:bg-blue-50">Completed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  const handleExport = () => {
    // Generate CSV content
    const headers = ["Car", "Renter", "Start Date", "End Date", "Amount", "Status"];
    const csvContent = 
      headers.join(",") + 
      "\n" + 
      filteredBookings.map(booking => 
        `"${booking.car}","${booking.renter}","${booking.startDate}","${booking.endDate}","${booking.amount}","${booking.status}"`
      ).join("\n");
      
    // Create download link
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `bookings-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const viewBookingDetails = (id: string) => {
    // In a real application, this would navigate to a booking details page
    toast({
      title: "View Booking Details",
      description: `Viewing details for booking ${id}`,
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Bookings</CardTitle>
          <CardDescription>Bookings made on the platform</CardDescription>
        </div>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search bookings..."
              className="pl-8 w-[200px]"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <Button variant="outline" size="sm" className="h-9" onClick={handleExport}>
            <FileDown className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Car</TableHead>
                <TableHead>Renter</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">
                    No bookings found
                  </TableCell>
                </TableRow>
              ) : (
                filteredBookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell>{booking.car}</TableCell>
                    <TableCell>{booking.renter}</TableCell>
                    <TableCell>
                      {booking.startDate} to {booking.endDate}
                    </TableCell>
                    <TableCell>RWF {booking.amount.toLocaleString()}</TableCell>
                    <TableCell>{getStatusBadge(booking.status)}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          onClick={() => viewBookingDetails(booking.id)}
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default BookingsTab;
