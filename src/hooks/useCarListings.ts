
import { useState, useEffect } from "react";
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

  useEffect(() => {
    fetchCarListings();
  }, []);
  
  const fetchCarListings = async () => {
    setIsLoading(true);
    try {
      // Fetch car listings from the database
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
          rejection_note
        `);
      
      if (carsError) {
        console.error("Error fetching car listings:", carsError);
        throw carsError;
      }
      
      if (!carsData) {
        setListings([]);
        return;
      }
      
      // Create an array to hold the formatted listings
      const formattedListings: CarListing[] = [];
      
      // Process each car
      for (const car of carsData) {
        // Get owner details
        const { data: ownerData, error: ownerError } = await supabase
          .from('profiles')
          .select('first_name, last_name')
          .eq('id', car.owner_id)
          .single();
        
        if (ownerError) console.error("Error fetching owner details:", ownerError);
        
        // Create a proper Profile object or null
        const ownerProfile: Profile | null = ownerData ? {
          first_name: ownerData.first_name || '',
          last_name: ownerData.last_name || '',
          email: '' // email might not be available in profiles table
        } : null;
        
        formattedListings.push({
          id: car.id,
          make: car.make,
          model: car.model,
          car: `${car.make} ${car.model}`,
          owner: ownerProfile,
          owner_id: car.owner_id,
          location: car.location,
          price_per_day: 0, // Default value
          year: 0, // Default value
          created_at: car.created_at,
          image_url: null,
          status: car.available === null ? "pending" : car.available ? "approved" : "rejected",
          date: new Date(car.created_at).toISOString().split('T')[0],
          rejection_note: car.rejection_note,
          available: car.available
        });
      }
      
      setListings(formattedListings);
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
  };
  
  const handleApproveReject = async (id: string, approve: boolean) => {
    // For rejection, open dialog to collect reason
    if (!approve) {
      setRejectCarId(id);
      setRejectionNote("");
      setRejectionDialogOpen(true);
      return;
    }
    
    // For approval, proceed directly
    await processApprovalOrRejection(id, approve);
  };
  
  const processApprovalOrRejection = async (id: string, approve: boolean, note: string = "") => {
    // Add the id to processing state
    setProcessingIds(prev => [...prev, id]);
    
    try {
      // Update the car's available status and rejection note if applicable
      const updateData: { available: boolean; rejection_note?: string } = {
        available: approve
      };
      
      if (!approve && note) {
        updateData.rejection_note = note;
      }
      
      const { error } = await supabase
        .from('cars')
        .update(updateData)
        .eq('id', id);
        
      if (error) throw error;
      
      // Update the local state
      setListings(prev => 
        prev.map(listing => 
          listing.id === id 
            ? { 
                ...listing, 
                status: approve ? 'approved' : 'rejected',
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
      
      // Close the dialog if it was a rejection
      setRejectionDialogOpen(false);
      
    } catch (error) {
      console.error(`Error ${approve ? 'approving' : 'rejecting'} car:`, error);
      toast({
        title: "Error",
        description: `Failed to ${approve ? 'approve' : 'reject'} the car listing.`,
        variant: "destructive"
      });
    } finally {
      // Remove the id from processing state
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
    handleSubmitRejection
  };
};
