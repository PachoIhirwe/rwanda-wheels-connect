import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle2, XCircle, Info, Car, Calendar } from "lucide-react";

interface Profile {
  first_name: string;
  last_name: string;
  email: string;
}

interface CarListing {
  id: string;
  make: string;
  model: string;
  year: number;
  owner_id: string;
  created_at: string;
  image_url: string | null;
  price_per_day: number;
  location: string;
  available: boolean | null;
  owner: Profile | null;
}

interface BookingRequest {
  id: string;
  car_id: string;
  renter_id: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
  created_at: string;
  car: {
    make: string;
    model: string;
    year: number;
    image_url: string | null;
  };
  renter: Profile | null;
}

const ApprovalsTab = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'cars' | 'bookings'>('cars');
  const [pendingCars, setPendingCars] = useState<CarListing[]>([]);
  const [pendingBookings, setPendingBookings] = useState<BookingRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [rejectionNote, setRejectionNote] = useState("");
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (activeTab === 'cars') {
      fetchPendingCars();
    } else {
      fetchPendingBookings();
    }
  }, [activeTab]);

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
        // If owner is an error object, set it to null
        const owner = car.owner && typeof car.owner === 'object' && !('error' in car.owner) 
          ? car.owner as Profile
          : null;
          
        return {
          ...car,
          owner,
          image_url: car.image_url || null
        } as CarListing;
      });
      
      setPendingCars(transformedData);
    } catch (error) {
      console.error('Error fetching pending car listings:', error);
      toast({
        title: "Error",
        description: "Failed to fetch pending car listings",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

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
        // If renter is an error object, set it to null
        const renter = booking.renter && typeof booking.renter === 'object' && !('error' in booking.renter) 
          ? booking.renter as Profile 
          : null;
          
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
      toast({
        title: "Error",
        description: "Failed to fetch pending bookings",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveCar = async (carId: string) => {
    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from('cars')
        .update({ available: true })
        .eq('id', carId);
        
      if (error) throw error;
      
      toast({
        title: "Car Approved",
        description: "The car listing is now live on the platform",
      });
      
      // Refresh the list
      fetchPendingCars();
    } catch (error) {
      console.error('Error approving car:', error);
      toast({
        title: "Error",
        description: "Failed to approve car listing",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectCar = async () => {
    if (!selectedCarId) return;
    
    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from('cars')
        .update({ 
          available: false,
          rejection_note: rejectionNote || "Car listing rejected by admin" 
        })
        .eq('id', selectedCarId);
        
      if (error) throw error;
      
      toast({
        title: "Car Rejected",
        description: "The car listing has been rejected",
      });
      
      // Reset state and refresh the list
      setRejectionNote("");
      setSelectedCarId(null);
      setRejectDialogOpen(false);
      fetchPendingCars();
    } catch (error) {
      console.error('Error rejecting car:', error);
      toast({
        title: "Error",
        description: "Failed to reject car listing",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const openRejectDialog = (carId: string) => {
    setSelectedCarId(carId);
    setRejectionNote("");
    setRejectDialogOpen(true);
  };

  const handleApproveBooking = async (bookingId: string) => {
    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'approved' })
        .eq('id', bookingId);
        
      if (error) throw error;
      
      toast({
        title: "Booking Approved",
        description: "The booking request has been approved",
      });
      
      // Refresh the list
      fetchPendingBookings();
    } catch (error) {
      console.error('Error approving booking:', error);
      toast({
        title: "Error",
        description: "Failed to approve booking request",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectBooking = async (bookingId: string) => {
    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'rejected' })
        .eq('id', bookingId);
        
      if (error) throw error;
      
      toast({
        title: "Booking Rejected",
        description: "The booking request has been rejected",
      });
      
      // Refresh the list
      fetchPendingBookings();
    } catch (error) {
      console.error('Error rejecting booking:', error);
      toast({
        title: "Error",
        description: "Failed to reject booking request",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Approval Requests</CardTitle>
        <CardDescription>
          Manage pending car listings and booking requests
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs 
          value={activeTab} 
          onValueChange={(value) => setActiveTab(value as 'cars' | 'bookings')}
          className="space-y-4"
        >
          <TabsList>
            <TabsTrigger value="cars" className="flex items-center gap-2">
              <Car className="h-4 w-4" />
              Car Listing Approvals
            </TabsTrigger>
            <TabsTrigger value="bookings" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Booking Approvals
            </TabsTrigger>
          </TabsList>
          
          {/* Car Listings Approval Tab */}
          <TabsContent value="cars" className="space-y-4">
            {isLoading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : pendingCars.length === 0 ? (
              <Alert className="bg-muted">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  No pending car listings require approval.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-6">
                {pendingCars.map((car) => (
                  <Card key={car.id} className="overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="aspect-video relative">
                        <img
                          src={car.image_url || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1470&auto=format&fit=crop"}
                          alt={`${car.make} ${car.model}`}
                          className="w-full h-full object-cover"
                        />
                        <Badge 
                          className="absolute top-2 right-2 bg-yellow-100 text-yellow-800 border-yellow-200"
                        >
                          Pending Approval
                        </Badge>
                      </div>
                      <div className="md:col-span-3 p-4 md:p-6 flex flex-col">
                        <div>
                          <h3 className="text-lg font-bold">{car.make} {car.model} {car.year}</h3>
                          <p className="text-sm text-muted-foreground mb-2">
                            RWF {car.price_per_day.toLocaleString()} per day
                          </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <p className="text-sm font-medium">Location</p>
                            <p className="text-sm text-muted-foreground">{car.location}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Submitted On</p>
                            <p className="text-sm text-muted-foreground">{formatDate(car.created_at)}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Owner</p>
                            <p className="text-sm text-muted-foreground">
                              {car.owner ? `${car.owner.first_name} ${car.owner.last_name}` : 'Unknown Owner'}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Contact</p>
                            <p className="text-sm text-muted-foreground">{car.owner?.email || 'No email available'}</p>
                          </div>
                        </div>
                        <div className="mt-auto flex space-x-3">
                          <Button
                            onClick={() => handleApproveCar(car.id)}
                            disabled={isProcessing}
                            className="flex-1"
                          >
                            {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => openRejectDialog(car.id)}
                            disabled={isProcessing}
                            className="flex-1"
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
          
          {/* Booking Approvals Tab */}
          <TabsContent value="bookings" className="space-y-4">
            {isLoading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : pendingBookings.length === 0 ? (
              <Alert className="bg-muted">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  No pending booking requests require approval.
                </AlertDescription>
              </Alert>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Car</TableHead>
                    <TableHead>Renter</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingBookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="h-10 w-10 rounded overflow-hidden bg-muted">
                            <img
                              src={booking.car?.image_url || "https://via.placeholder.com/40"}
                              alt={`${booking.car?.make} ${booking.car?.model}`}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium">{booking.car?.make} {booking.car?.model}</p>
                            <p className="text-xs text-muted-foreground">{booking.car?.year}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>
                            {booking.renter 
                              ? `${booking.renter.first_name} ${booking.renter.last_name}` 
                              : 'Unknown User'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {booking.renter?.email || 'No email available'}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-xs text-muted-foreground">From</p>
                          <p className="font-medium">{formatDate(booking.start_date)}</p>
                          <p className="text-xs text-muted-foreground mt-1">To</p>
                          <p className="font-medium">{formatDate(booking.end_date)}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">RWF {booking.total_price.toLocaleString()}</p>
                      </TableCell>
                      <TableCell>
                        <p>{formatDate(booking.created_at)}</p>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleApproveBooking(booking.id)}
                            disabled={isProcessing}
                            className="text-green-600 border-green-600 hover:bg-green-50"
                          >
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRejectBooking(booking.id)}
                            disabled={isProcessing}
                            className="text-destructive border-destructive hover:bg-red-50"
                          >
                            <XCircle className="mr-1 h-3 w-3" />
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>

      {/* Rejection Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Car Listing</DialogTitle>
            <DialogDescription>
              Please provide a reason for the rejection. This will be shared with the car owner.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Enter rejection reason..."
            value={rejectionNote}
            onChange={(e) => setRejectionNote(e.target.value)}
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRejectDialogOpen(false)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRejectCar}
              disabled={isProcessing}
              variant="destructive"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Rejecting...
                </>
              ) : (
                "Reject Listing"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default ApprovalsTab;
