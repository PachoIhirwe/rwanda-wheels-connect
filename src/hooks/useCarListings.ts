
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { CarListing, Profile } from "@/types/admin";

export const useCarListings = () => {
  const [listings, setListings] = useState<CarListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingIds, setProcessingIds] = useState<string[]>([]);
  const [rejectionNote, setRejectionNote] = useState("");
  const [rejectCarId, setRejectCarId] = useState<string | null>(null);
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);
  const { toast } = useToast();

  const isFetching = useCallback(() => processingIds.length > 0, [processingIds]);
  
  const refreshListings = useCallback(async (showToast = false) => {
    if (isFetching()) {
      console.log("Skipping refresh as we're already processing operations");
      return;
    }
    
    console.log("Refreshing car listings data...");
    setIsLoading(true);
    
    try {
      const { data: carsData, error: carsError } = await supabase
        .from('cars')
        .select(`
          id, 
          make, 
          model, 
          location, 
          available, 
          created_at,
          owner_id,
          rejection_note,
          price_per_day,
          year
        `);
      
      if (carsError) {
        console.error("Error fetching car listings:", carsError);
        throw carsError;
      }
      
      if (!carsData) {
        console.log("No car listings data returned");
        setListings([]);
        return;
      }
      
      console.log(`Fetched ${carsData.length} car listings`);
      
      const formattedListings: CarListing[] = [];
      
      for (const car of carsData) {
        const { data: ownerData, error: ownerError } = await supabase
          .from('profiles')
          .select('first_name, last_name')
          .eq('id', car.owner_id)
          .single();
        
        if (ownerError) {
          console.error("Error fetching owner details:", ownerError);
        }
        
        // Fixed: Create profile object correctly without trying to access email
        const ownerProfile: Profile | null = ownerData ? {
          first_name: ownerData.first_name || '',
          last_name: ownerData.last_name || '',
          email: '' // Keep this as an empty string since it's required by the Profile type
        } : null;
        
        formattedListings.push({
          id: car.id,
          make: car.make,
          model: car.model,
          car: `${car.make} ${car.model}`,
          owner: ownerProfile,
          owner_id: car.owner_id,
          location: car.location,
          price_per_day: car.price_per_day || 0,
          year: car.year || 0,
          created_at: car.created_at,
          image_url: null,
          status: car.available === null ? "pending" : car.available ? "approved" : "rejected",
          date: new Date(car.created_at).toISOString().split('T')[0],
          rejection_note: car.rejection_note,
          available: car.available
        });
      }
      
      console.log("Processed car listings:", formattedListings.length);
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
  }, [toast, isFetching, processingIds.length]);
  
  useEffect(() => {
    refreshListings();
  }, [refreshListings]);
  
  const handleApproveReject = async (id: string, approve: boolean) => {
    if (!approve) {
      setRejectCarId(id);
      setRejectionNote("");
      setRejectionDialogOpen(true);
      return;
    }
    
    await processApprovalOrRejection(id, approve);
  };
  
  const processApprovalOrRejection = async (id: string, approve: boolean, note: string = "") => {
    setProcessingIds(prev => [...prev, id]);
    
    try {
      console.log(`Processing ${approve ? 'approval' : 'rejection'} for car: ${id}`);
      
      const updateData: { available: boolean; rejection_note?: string } = {
        available: approve
      };
      
      if (!approve && note) {
        updateData.rejection_note = note;
      }
      
      const { data, error } = await supabase
        .from('cars')
        .update(updateData)
        .eq('id', id)
        .select();
        
      if (error) {
        console.error(`Error ${approve ? 'approving' : 'rejecting'} car:`, error);
        throw error;
      }
      
      console.log(`Car ${approve ? 'approval' : 'rejection'} response:`, data);
      
      setListings(prev => 
        prev.map(listing => 
          listing.id === id 
            ? { 
                ...listing, 
                status: approve ? 'approved' : 'rejected',
                available: approve,
                rejection_note: !approve ? note : listing.rejection_note
              }
            : listing
        )
      );
      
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
