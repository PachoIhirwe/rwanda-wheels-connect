import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Info, CheckCircle2, XCircle } from "lucide-react";
import { BookingRequest } from "@/types/admin";

interface BookingApprovalsTabProps {
  pendingBookings: BookingRequest[];
  isLoading: boolean;
  onRefresh: () => void;
}

const BookingApprovalsTab = ({ 
  pendingBookings, 
  isLoading, 
  onRefresh 
}: BookingApprovalsTabProps) => {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleBookingAction = async (bookingId: string, approve: boolean) => {
    setIsProcessing(true);
    try {
      const { error: bookingError } = await supabase
        .from('bookings')
        .update({ status: approve ? 'approved' : 'rejected' })
        .eq('id', bookingId);
        
      if (bookingError) throw bookingError;

      const { error: logError } = await supabase
        .from('approval_logs')
        .insert({
          entity_type: 'booking',
          entity_id: bookingId,
          action: approve ? 'approved' : 'rejected',
          admin_id: (await supabase.auth.getUser()).data.user?.id
        });
        
      if (logError) throw logError;
      
      toast({
        title: `Booking ${approve ? 'Approved' : 'Rejected'}`,
        description: `The booking request has been ${approve ? 'approved' : 'rejected'}`,
      });
      
      onRefresh();
    } catch (error) {
      console.error(`Error ${approve ? 'approving' : 'rejecting'} booking:`, error);
      toast({
        title: "Error",
        description: `Failed to ${approve ? 'approve' : 'reject'} booking request`,
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (pendingBookings.length === 0) {
    return (
      <Alert className="bg-muted">
        <Info className="h-4 w-4" />
        <AlertDescription>
          No pending booking requests require approval.
        </AlertDescription>
      </Alert>
    );
  }

  return (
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
        {pendingBookings.map((booking) => {
          const renterName = booking.renter 
            ? `${booking.renter.first_name} ${booking.renter.last_name}` 
            : 'Unknown User';
            
          const renterEmail = booking.renter?.email || 'No email available';
          
          return (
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
                  <p>{renterName}</p>
                  <p className="text-xs text-muted-foreground">{renterEmail}</p>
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
                    onClick={() => handleBookingAction(booking.id, true)}
                    disabled={isProcessing}
                    className="text-green-600 border-green-600 hover:bg-green-50"
                  >
                    <CheckCircle2 className="mr-1 h-3 w-3" />
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBookingAction(booking.id, false)}
                    disabled={isProcessing}
                    className="text-destructive border-destructive hover:bg-red-50"
                  >
                    <XCircle className="mr-1 h-3 w-3" />
                    Reject
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};

export default BookingApprovalsTab;
