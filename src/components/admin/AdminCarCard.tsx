import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { Check, X, AlertCircle, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CarListing } from "@/types/admin";
import { approveRejectCar } from "@/utils/carApprovalUtils";
import { supabase } from "@/integrations/supabase/client";

interface AdminCarCardProps {
  car: CarListing;
  onRefresh: () => void;
  onOpenRejectDialog: (carId: string) => void;
}

const AdminCarCard = ({ car, onRefresh, onOpenRejectDialog }: AdminCarCardProps) => {
  const { toast } = useToast();
  const [isApproving, setIsApproving] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  
  // Check auth status when component mounts
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          console.error("Session check error:", error);
          setHasSession(false);
          toast({
            title: "Authentication Error",
            description: "Please sign in again to continue",
            variant: "destructive"
          });
        } else {
          setHasSession(!!data.session);
          if (!data.session) {
            toast({
              title: "Not Authenticated",
              description: "Please sign in to approve car listings",
              variant: "destructive"
            });
          }
        }
      } catch (err) {
        console.error("Error checking session:", err);
        setHasSession(false);
      }
    };
    
    checkSession();
  }, [toast]);
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const handleApproveCar = async () => {
    if (isApproving) return; // Prevent multiple clicks
    
    setIsApproving(true);
    try {
      console.log(`Approving car with ID: ${car.id}`);
      
      // First check if we're logged in
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        console.error("No active session found");
        
        // Try to refresh the session
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
        if (refreshError || !refreshData.session) {
          console.error("Session refresh failed:", refreshError);
          toast({
            title: "Authentication Error",
            description: "Your session has expired. Please sign in again.",
            variant: "destructive"
          });
          setIsApproving(false);
          return;
        }
        
        console.log("Session refreshed successfully");
      }
      
      // Use the utility function for consistent approval handling
      const result = await approveRejectCar(car.id, true);
      
      console.log('Car approval response:', result);
      
      toast({
        title: "Car Approved",
        description: "The car listing has been approved successfully",
      });
      
      // Force a refresh of the data with a slight delay to allow the database to update
      setTimeout(() => {
        onRefresh();
      }, 1000);
    } catch (error: any) {
      console.error('Error approving car:', error);
      
      // More user-friendly error message based on error type
      let errorMessage = 'Unknown error occurred';
      
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'object' && error !== null && 'message' in error) {
        errorMessage = String(error.message);
      }
      
      // Specialized messages for common error cases
      if (errorMessage.includes('Authentication') || 
          errorMessage.includes('session') || 
          errorMessage.includes('sign in')) {
        toast({
          title: "Authentication Error",
          description: "Please sign in again to continue",
          variant: "destructive"
        });
        
        // Try to refresh the session in the background
        try {
          await supabase.auth.refreshSession();
        } catch (refreshError) {
          console.error("Failed to refresh session:", refreshError);
        }
      } else if (errorMessage.includes('permission') || errorMessage.includes('privileges')) {
        toast({
          title: "Permission Denied",
          description: "You don't have permission to approve this car listing",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Approval Failed",
          description: `Failed to approve car: ${errorMessage}`,
          variant: "destructive"
        });
      }
    } finally {
      setIsApproving(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{car.make} {car.model} {car.year}</CardTitle>
            <CardDescription>
              {formatDistanceToNow(new Date(car.created_at), { addSuffix: true })}
            </CardDescription>
          </div>
          <Badge variant="outline" className="bg-amber-50 text-amber-800">
            Pending Approval
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <div className="aspect-video rounded-md overflow-hidden bg-muted">
              {car.image_url ? (
                <img 
                  src={car.image_url} 
                  alt={`${car.make} ${car.model}`} 
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="flex items-center justify-center h-full bg-muted">
                  <AlertCircle className="h-6 w-6 text-muted-foreground" />
                </div>
              )}
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">Owner</h4>
              <div className="flex items-center gap-2">
                <Avatar className="h-7 w-7">
                  <AvatarImage src="" />
                  <AvatarFallback>
                    {car.owner?.first_name && car.owner?.last_name 
                      ? getInitials(`${car.owner.first_name} ${car.owner.last_name}`)
                      : "U"
                    }
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">
                  {car.owner?.first_name && car.owner?.last_name 
                    ? `${car.owner.first_name} ${car.owner.last_name}`
                    : car.owner?.email || "Unknown User"
                  }
                </span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Location</h4>
                <p className="text-sm">{car.location}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Price per day</h4>
                <p className="text-sm">RWF {car.price_per_day.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2 pt-3">
        <Button 
          variant="outline" 
          onClick={() => onOpenRejectDialog(car.id)}
          disabled={isApproving}
        >
          <X className="mr-1 h-4 w-4" />
          Reject
        </Button>
        <Button 
          onClick={handleApproveCar}
          disabled={isApproving || hasSession === false}
        >
          {isApproving ? (
            <>
              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
              Approving...
            </>
          ) : (
            <>
              <Check className="mr-1 h-4 w-4" />
              Approve
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default AdminCarCard;
