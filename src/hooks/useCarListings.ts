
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
  const [isRefreshing, setIsRefreshing] = useState(false);
  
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
    openRejectionDialog,
    closeRejectionDialog
  } = useRejectionDialog();

  // Function to refresh car listings data
  const refreshListings = useCallback(async (showToast = false) => {
    // Prevent multiple simultaneous refresh calls
    if (isRefreshing) {
      console.log("Already refreshing, skipping duplicate request");
      return;
    }
    
    setIsRefreshing(true);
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
      setIsRefreshing(false);
    }
  }, [toast, startLoading, stopLoading, isRefreshing]);
  
  // Initial data load - ONLY ONCE on mount
  useEffect(() => {
    refreshListings();
  }, [refreshListings]);
  
  // Handler for approving or rejecting a car listing
  const handleApproveReject = async (id: string, approve: boolean) => {
    // If already processing this car, prevent duplicate requests
    if (processingIds.includes(id)) {
      console.log(`Already processing car ${id}, skipping duplicate request`);
      return;
    }
    
    if (!approve) {
      openRejectionDialog(id);
      return;
    }
    
    await processApprovalOrRejection(id, approve);
  };
  
  // Process approval or rejection
  const processApprovalOrRejection = async (id: string, approve: boolean, note: string = "") => {
    console.log(`Starting ${approve ? 'approval' : 'rejection'} process for car ID: ${id}`);
    
    // Prevent duplicate processing
    if (processingIds.includes(id)) {
      console.log(`Already processing car ${id}, skipping duplicate request`);
      return;
    }
    
    addProcessingId(id);
    
    try {
      // Update local state first for immediate feedback
      setListings(prev => updateCarListingStatus(prev, id, approve, note));
      
      // Make the API call to update the car status
      await approveRejectCar(id, approve, note);
      
      // Show success toast
      toast({
        title: approve ? "Car Approved" : "Car Rejected",
        description: `The car listing has been ${approve ? 'approved' : 'rejected'} successfully.`,
        variant: approve ? "default" : "destructive",
      });
      
      // Close the rejection dialog if it's open
      if (!approve) {
        setRejectionDialogOpen(false);
      }
      
      // Remove processing state
      removeProcessingId(id);
      
    } catch (error) {
      console.error(`Error ${approve ? 'approving' : 'rejecting'} car:`, error);
      
      // Revert the local state change since the API call failed
      toast({
        title: "Error",
        description: `Failed to ${approve ? 'approve' : 'reject'} the car listing.`,
        variant: "destructive"
      });
      
      // Remove the processing state
      removeProcessingId(id);
      
      // Refresh to get the current state
      refreshListings(false);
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
