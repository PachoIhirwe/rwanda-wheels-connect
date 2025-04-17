
import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { CarListing } from "@/types/admin";
import { fetchCarListings } from "@/utils/carListingsFetcher";
import { approveRejectCar, updateCarListingStatus } from "@/utils/carApprovalUtils";
import { useRejectionDialog } from "@/hooks/useRejectionDialog";

export const useCarListings = () => {
  const [listings, setListings] = useState<CarListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingIds, setProcessingIds] = useState<string[]>([]);
  const { toast } = useToast();
  
  // Use our rejection dialog hook
  const {
    rejectionNote,
    setRejectionNote,
    rejectCarId,
    rejectionDialogOpen,
    setRejectionDialogOpen,
    openRejectionDialog
  } = useRejectionDialog();

  const isFetching = useCallback(() => processingIds.length > 0, [processingIds]);
  
  // Function to refresh car listings data
  const refreshListings = useCallback(async (showToast = false) => {
    if (isFetching()) {
      console.log("Skipping refresh as we're already processing operations");
      return;
    }
    
    setIsLoading(true);
    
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
      setIsLoading(false);
    }
  }, [toast, isFetching]);
  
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
    setProcessingIds(prev => [...prev, id]);
    
    try {
      await approveRejectCar(id, approve, note);
      
      setListings(prev => updateCarListingStatus(prev, id, approve, note));
      
      toast({
        title: approve ? "Car Approved" : "Car Rejected",
        description: `The car listing has been ${approve ? 'approved' : 'rejected'} successfully.`,
        variant: approve ? "default" : "destructive",
      });
      
      setRejectionDialogOpen(false);
      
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
      setProcessingIds(prev => prev.filter(item => item !== id));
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
