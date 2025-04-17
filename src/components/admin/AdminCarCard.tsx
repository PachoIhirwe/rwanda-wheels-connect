
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { Check, X, AlertCircle, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CarListing } from "@/types/admin";

interface AdminCarCardProps {
  car: CarListing;
  onRefresh: () => void;
  onOpenRejectDialog: (carId: string) => void;
}

const AdminCarCard = ({ car, onRefresh, onOpenRejectDialog }: AdminCarCardProps) => {
  const { toast } = useToast();
  const [isApproving, setIsApproving] = useState(false);
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const handleApproveCar = async () => {
    setIsApproving(true);
    try {
      console.log(`Approving car with ID: ${car.id}`);
      
      // Update to explicitly set available = true
      const { data, error } = await supabase
        .from('cars')
        .update({ 
          available: true,
          rejection_note: null // Clear any previous rejection notes
        })
        .eq('id', car.id)
        .select();
        
      if (error) {
        console.error('Error approving car:', error);
        throw error;
      }
      
      console.log('Car approval response:', data);
      
      toast({
        title: "Car Approved",
        description: "The car listing has been approved successfully",
      });
      
      // Force a refresh of the data with a slight delay to allow the database to update
      setTimeout(() => {
        onRefresh();
      }, 500);
    } catch (error) {
      console.error('Error approving car:', error);
      toast({
        title: "Error",
        description: "Failed to approve car listing. Please try again.",
        variant: "destructive"
      });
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
        >
          <X className="mr-1 h-4 w-4" />
          Reject
        </Button>
        <Button 
          onClick={handleApproveCar}
          disabled={isApproving}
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
