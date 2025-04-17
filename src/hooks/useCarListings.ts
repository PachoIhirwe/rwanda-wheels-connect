
import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { CarListing } from "@/types/admin";
import { fetchCarListings } from "@/utils/carListingsFetcher";
import { approveRejectCar, updateCarListingStatus } from "@/utils/carApprovalUtils";
import { useRejectionDialog } from "@/hooks/useRejectionDialog";
import { useLoadingState } from "@/hooks/useLoadingState";

export const useCarListings = () => {
  const [listings, setListings] = useState<CarListing[]>([]);
  const { toast } = useToast();
  
  // Use our loading state hook
  const {
    isLoading,
    startLoading,
    stopLoading,
    processingIds,
    addProcessingId,
    removeProcessingId,
    isProcessing
  } = useLoadingState();
  
  // Use our rejection dialog hook
  const {
    rejectionNote,
    setRejectionNote,
    rejectCarId,
    rejectionDialogOpen,
    setRejectionDialogOpen,
    openRejectionDialog
  } = useRejectionDialog();

  // Function to refresh car listings data
  const refreshListings = useCallback(async (showToast = false) => {
    if (processingIds.length > 0) {
      console.log("Skipping refresh as we're already processing operations");
      return;
    }
    
    startLoading();
    
    try {
      const formattedListings = await fetchCarListings();
      setListings(formattedListings);
      
      if (showToast) {
        toast({
          title: "Updated",
          description: "Car listings have been refreshed",
        });
      }
    } catch (error) {
      console.error("Error fetching car listings:", error);
      toast({
        title: "Error",
        description: "Failed to fetch car listings",
        variant: "destructive"
      });
    } finally {
      stopLoading();
    }
  }, [toast, processingIds, startLoading, stopLoading]);
  
  // Initial data load
  useEffect(() => {
    refreshListings();
  }, [refreshListings]);
  
  // Handler for approving or rejecting a car listing
  const handleApproveReject = async (id: string, approve: boolean) => {
    if (!approve) {
      openRejectionDialog(id);
      return;
    }
    
    await processApprovalOrRejection(id, approve);
  };
  
  // Process approval or rejection
  const processApprovalOrRejection = async (id: string, approve: boolean, note: string = "") => {
    console.log(`Starting ${approve ? 'approval' : 'rejection'} process for car ID: ${id}`);
    addProcessingId(id);
    
    try {
      // Make the API call to update the car status
      const result = await approveRejectCar(id, approve, note);
      console.log(`${approve ? 'Approval' : 'Rejection'} API response:`, result);
      
      // Update local state with the new status
      setListings(prev => updateCarListingStatus(prev, id, approve, note));
      
      // Show success toast
      toast({
        title: approve ? "Car Approved" : "Car Rejected",
        description: `The car listing has been ${approve ? 'approved' : 'rejected'} successfully.`,
        variant: approve ? "default" : "destructive",
      });
      
      // Close the rejection dialog if it's open
      setRejectionDialogOpen(false);
      
      // Refresh the data after a short delay to ensure DB consistency
      setTimeout(() => {
        refreshListings(false);
      }, 500);
      
    } catch (error) {
      console.error(`Error ${approve ? 'approving' : 'rejecting'} car:`, error);
      toast({
        title: "Error",
        description: `Failed to ${approve ? 'approve' : 'reject'} the car listing.`,
        variant: "destructive"
      });
    } finally {
      removeProcessingId(id);
    }
  };

  // Submit rejection with note
  const handleSubmitRejection = () => {
    if (rejectCarId) {
      processApprovalOrRejection(rejectCarId, false, rejectionNote);
    }
  };

  return {
    listings,
    isLoading,
    processingIds,
    rejectionNote,
    rejectionDialogOpen,
    setRejectionNote,
    setRejectionDialogOpen,
    handleApproveReject,
    handleSubmitRejection,
    refreshListings
  };
};
