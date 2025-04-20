
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Info, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
  const [authError, setAuthError] = useState<string | null>(null);

  // Check authentication status on component mount with improved error handling
  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log("Checking authentication status...");
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error("Auth check error:", error);
          setAuthError("Failed to verify authentication status");
        } else if (!data.session) {
          console.log("No active session found");
          
          // Try refreshing the session once
          const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
          
          if (refreshError || !refreshData.session) {
            console.error("Session refresh failed:", refreshError);
            setAuthError("No active session found. Please sign in.");
          } else {
            console.log("Session refreshed successfully");
          }
        } else {
          console.log("User is authenticated:", data.session.user.id);
        }
        
        setAuthChecked(true);
      } catch (err) {
        console.error("Exception checking auth status:", err);
        setAuthError("Error verifying authentication");
        setAuthChecked(true); // Set to true anyway to not block the UI
      }
    };
    
    checkAuth();
  }, []);

  // Add a delay before initial data load with improved reliability
  useEffect(() => {
    if (!initialLoadDone && authChecked) {
      console.log("CarApprovalsTab mounted, scheduling initial load");
      
      // First attempt will be after a short delay
      const firstAttempt = setTimeout(() => {
        console.log("Executing first data refresh attempt");
        onRefresh();
        
        // If we have auth errors, we'll try one more time after refreshing the session
        if (authError) {
          console.log("Auth error detected, will attempt to refresh session");
          
          supabase.auth.refreshSession().then(({ data }) => {
            if (data.session) {
              console.log("Session refreshed successfully, trying data load again");
              
              // After refreshing session, try data load again after a longer delay
              setTimeout(() => {
                console.log("Executing second refresh attempt after session refresh");
                onRefresh();
                setInitialLoadDone(true);
              }, 1500);
            } else {
              console.log("Failed to refresh session, no valid session available");
              setInitialLoadDone(true);
            }
          }).catch(err => {
            console.error("Failed to refresh session:", err);
            setInitialLoadDone(true);
          });
        } else {
          setInitialLoadDone(true);
        }
      }, 1200);
      
      return () => clearTimeout(firstAttempt);
    }
  }, [onRefresh, initialLoadDone, authChecked, authError]);

  const handleRejectCar = async (rejectionNote: string) => {
    if (!selectedCarId) return;
    
    setIsProcessing(true);
    try {
      console.log(`Rejecting car ${selectedCarId} with note: ${rejectionNote}`);
      
      // First check auth status
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        // Try to refresh the session
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
        if (refreshError || !refreshData.session) {
          toast({
            title: "Authentication Error",
            description: "Your session has expired. Please sign in again",
            variant: "destructive"
          });
          return;
        }
        console.log("Session refreshed successfully");
      }
      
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
      }, 1000);
    } catch (error: any) {
      console.error('Error rejecting car:', error);
      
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
      } else if (errorMessage.includes('permission') || errorMessage.includes('privileges')) {
        toast({
          title: "Permission Denied",
          description: "You don't have permission to reject this car listing",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Rejection Failed",
          description: `Failed to reject car: ${errorMessage}`,
          variant: "destructive"
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const openRejectDialog = (carId: string) => {
    setSelectedCarId(carId);
    setRejectDialogOpen(true);
  };

  // Show auth error state if authentication failed
  if (authError) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Authentication Error</AlertTitle>
        <AlertDescription>
          {authError} Please try signing out and back in, or refresh the page.
        </AlertDescription>
      </Alert>
    );
  }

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
