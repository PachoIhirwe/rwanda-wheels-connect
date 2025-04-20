
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import RejectionDialog from "./RejectionDialog";
import AdminCarCard from "./AdminCarCard";
import { CarListing } from "@/types/admin";
import { approveRejectCar } from "@/utils/carApprovalUtils";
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
  const [authChecked, setAuthChecked] = useState(false);

  // Check authentication status on component mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        setAuthChecked(true);
        console.log("Auth status:", data.session ? "Authenticated" : "Not authenticated");
      } catch (err) {
        console.error("Error checking auth status:", err);
        setAuthChecked(true); // Set to true anyway to not block the UI
      }
    };
    
    checkAuth();
  }, []);

  // Add a delay before initial data load
  useEffect(() => {
    if (!initialLoadDone && authChecked) {
      console.log("CarApprovalsTab mounted, scheduling initial load");
      const timer = setTimeout(() => {
        console.log("Executing delayed initial refresh in approvals tab");
        onRefresh();
        setInitialLoadDone(true);
      }, 1200);
      
      return () => clearTimeout(timer);
    }
  }, [onRefresh, initialLoadDone, authChecked]);

  const handleRejectCar = async (rejectionNote: string) => {
    if (!selectedCarId) return;
    
    setIsProcessing(true);
    try {
      // Use the utility function for consistent rejection handling
      await approveRejectCar(selectedCarId, false, rejectionNote);
      
      toast({
        title: "Car Rejected",
        description: "The car listing has been rejected",
      });
      
      setSelectedCarId(null);
      setRejectDialogOpen(false);
      
      // Give the database a moment to update before refreshing
      setTimeout(() => {
        onRefresh();
      }, 800);
    } catch (error) {
      console.error('Error rejecting car:', error);
      toast({
        title: "Error",
        description: "Failed to reject car listing. Please check your connection and try again.",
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
  if (isLoading || !initialLoadDone || !authChecked) {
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
