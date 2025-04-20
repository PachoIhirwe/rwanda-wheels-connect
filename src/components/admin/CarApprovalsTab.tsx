
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import RejectionDialog from "./RejectionDialog";
import AdminCarCard from "./AdminCarCard";
import { CarListing } from "@/types/admin";
import { supabase } from "@/integrations/supabase/client";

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
  
  // Simplify the initial load logic
  useEffect(() => {
    if (!initialLoadDone) {
      const timer = setTimeout(() => {
        onRefresh();
        setInitialLoadDone(true);
      }, 800);
      
      return () => clearTimeout(timer);
    }
  }, [onRefresh, initialLoadDone]);

  const handleRejectCar = async (rejectionNote: string) => {
    if (!selectedCarId) return;
    
    setIsProcessing(true);
    try {
      // Direct update to database without the utility
      const { error } = await supabase
        .from('cars')
        .update({
          available: false,
          rejection_note: rejectionNote,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedCarId);
      
      if (error) {
        throw error;
      }
      
      toast({
        title: "Car Rejected",
        description: "The car listing has been rejected",
      });
      
      setSelectedCarId(null);
      setRejectDialogOpen(false);
      
      // Give the database a moment to update before refreshing
      setTimeout(() => {
        onRefresh();
      }, 500);
    } catch (error: any) {
      console.error('Error rejecting car:', error);
      toast({
        title: "Rejection Failed",
        description: error.message || "Failed to reject car",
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

  // Show loading state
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
