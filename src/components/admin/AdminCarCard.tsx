
import { useState } from "react";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { CarListing } from "@/types/admin";

interface AdminCarCardProps {
  car: CarListing;
  onRefresh: () => void;
  onOpenRejectDialog: (carId: string) => void;
}

const AdminCarCard = ({ car, onRefresh, onOpenRejectDialog }: AdminCarCardProps) => {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleApproveCar = async () => {
    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from('cars')
        .update({ available: true })
        .eq('id', car.id);
        
      if (error) throw error;
      
      toast({
        title: "Car Approved",
        description: "The car listing is now live on the platform",
      });
      
      onRefresh();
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };
  
  // Get owner name safely
  const ownerName = car.owner 
    ? `${car.owner.first_name} ${car.owner.last_name}`
    : 'Unknown Owner';
  
  // Get owner email safely
  const ownerEmail = car.owner?.email || 'No email available';
  
  return (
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
              <p className="text-sm text-muted-foreground">{ownerName}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Contact</p>
              <p className="text-sm text-muted-foreground">{ownerEmail}</p>
            </div>
          </div>
          <div className="mt-auto flex space-x-3">
            <Button
              onClick={handleApproveCar}
              disabled={isProcessing}
              className="flex-1"
            >
              {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
              Approve
            </Button>
            <Button
              variant="outline"
              onClick={() => onOpenRejectDialog(car.id)}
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
  );
};

export default AdminCarCard;
