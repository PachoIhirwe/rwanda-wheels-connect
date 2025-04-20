
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import RejectionDialog from "./RejectionDialog";
import AdminCarCard from "./AdminCarCard";
import { CarListing } from "@/types/admin";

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
  const [initialLoadDone, setInitialLoadDone] = useState(false);

  // Add a delay before initial data load
  useEffect(() => {
    if (!initialLoadDone) {
      console.log("CarApprovalsTab mounted, scheduling initial load");
      const timer = setTimeout(() => {
        console.log("Executing delayed initial refresh in approvals tab");
        onRefresh();
        setInitialLoadDone(true);
      }, 1200);
      
      return () => clearTimeout(timer);
    }
  }, [onRefresh, initialLoadDone]);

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

  // Show loading state for a minimum amount of time even if data loads quickly
  // to prevent flickering UI components
  if (isLoading || !initialLoadDone) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!pendingCars || pendingCars.length === 0) {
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
        <AdminCarCard 
          key={car.id}
          car={car}
          onRefresh={onRefresh}
          onOpenRejectDialog={openRejectDialog}
        />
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
