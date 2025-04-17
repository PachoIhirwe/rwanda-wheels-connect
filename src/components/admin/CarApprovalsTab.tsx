
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Info, CheckCircle2, XCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import RejectionDialog from "./RejectionDialog";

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

interface CarApprovalsTabProps {
  pendingCars: CarListing[];
  isLoading: boolean;
  onRefresh: () => void;
}

const CarApprovalsTab = ({ 
  pendingCars, 
  isLoading, 
  onRefresh 
}: CarApprovalsTabProps) => {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);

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

  const handleRejectCar = async (rejectionNote: string) => {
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
      
      setSelectedCarId(null);
      setRejectDialogOpen(false);
      onRefresh();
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
    setRejectDialogOpen(true);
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

  if (pendingCars.length === 0) {
    return (
      <Alert className="bg-muted">
        <Info className="h-4 w-4" />
        <AlertDescription>
          No pending car listings require approval.
        </AlertDescription>
      </Alert>
    );
  }

  return (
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
      
      <RejectionDialog
        open={rejectDialogOpen}
        onOpenChange={setRejectDialogOpen}
        onReject={handleRejectCar}
        isProcessing={isProcessing}
      />
    </div>
  );
};

export default CarApprovalsTab;
