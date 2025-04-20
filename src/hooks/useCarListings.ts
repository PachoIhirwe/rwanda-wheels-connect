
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
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fetchAttempts, setFetchAttempts] = useState(0);
  const [dataFetchCalled, setDataFetchCalled] = useState(false);
  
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

  // Function to refresh car listings data with enhanced retry logic
  const refreshListings = useCallback(async (showToast = false) => {
    // Prevent multiple simultaneous refresh calls
    if (isRefreshing) {
      console.log("Already refreshing, skipping duplicate request");
      return;
    }
    
    setIsRefreshing(true);
    startLoading();
    setFetchError(null);
    setDataFetchCalled(true);
    
    try {
      console.log("Starting car listings fetch... (Attempt", fetchAttempts + 1, ")");
      const formattedListings = await fetchCarListings();
      console.log("Fetch completed, got", formattedListings.length, "listings");
      
      // Only update if we actually got data
      if (formattedListings && formattedListings.length > 0) {
        setListings(formattedListings);
        setFetchAttempts(0); // Reset attempts on success
        
        if (showToast) {
          toast({
            title: "Updated",
            description: `Car listings refreshed (${formattedListings.length} cars)`,
          });
        }
      } else {
        // If we got empty data but no error, it might be a server issue
        setFetchAttempts(prev => prev + 1);
        console.log("Empty data received, will retry...");
        
        // If this is the second attempt with empty data, show warning
        if (fetchAttempts > 0) {
          setFetchError("No listings found. Database may be empty or unavailable.");
        }
      }
    } catch (error) {
      console.error("Error in refreshListings:", error);
      setFetchError("Failed to load car listings. Please try again.");
      setFetchAttempts(prev => prev + 1);
      
      toast({
        title: "Error",
        description: "Failed to fetch car listings",
        variant: "destructive"
      });
      
      // After multiple failed attempts, try to recover with demo data
      if (fetchAttempts >= 2) {
        console.log("Multiple fetch attempts failed, using fallback data");
        // The fallback is now built into the fetcher
      }
    } finally {
      // Delay clearing loading state slightly to avoid UI flicker
      setTimeout(() => {
        stopLoading();
        setIsRefreshing(false);
      }, 500);
    }
  }, [toast, startLoading, stopLoading, isRefreshing, fetchAttempts]);
  
  // Initial data load with delayed execution
  useEffect(() => {
    if (!dataFetchCalled) {
      console.log("useCarListings hook mounted, scheduling initial data fetch");
      
      // Add slight delay to initial load to avoid race conditions
      const timer = setTimeout(() => {
        console.log("Executing initial fetch with delay");
        refreshListings();
      }, 1200);
      
      return () => clearTimeout(timer);
    }
  }, [refreshListings, dataFetchCalled]);
  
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
      
      // Show error toast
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
    fetchError,
    setRejectionNote,
    setRejectionDialogOpen,
    handleApproveReject,
    handleSubmitRejection,
    refreshListings
  };
};
