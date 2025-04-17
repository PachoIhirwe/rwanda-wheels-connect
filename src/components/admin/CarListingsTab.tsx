
import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import CarListingsTable from "./car-listings/CarListingsTable";
import SearchExportHeader from "./car-listings/SearchExportHeader";
import RejectionDialog from "./car-listings/RejectionDialog";
import { CarListing, Profile } from "@/types/admin";

const CarListingsTab = () => {
  const [listings, setListings] = useState<CarListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { session } = useAuth();
  const { toast } = useToast();
  const [processingIds, setProcessingIds] = useState<string[]>([]);
  const [rejectionNote, setRejectionNote] = useState("");
  const [rejectCarId, setRejectCarId] = useState<string | null>(null);
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);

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
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  const handleSubmitRejection = () => {
    if (rejectCarId) {
      processApprovalOrRejection(rejectCarId, false, rejectionNote);
    }
  };
  
  // Filter listings based on search term
  const filteredListings = listings.filter(listing => {
    const carName = `${listing.make} ${listing.model}`.toLowerCase();
    const ownerName = listing.owner 
      ? `${listing.owner.first_name} ${listing.owner.last_name}`.toLowerCase() 
      : '';
    const location = listing.location.toLowerCase();
    
    return carName.includes(searchTerm.toLowerCase()) ||
      ownerName.includes(searchTerm.toLowerCase()) ||
      location.includes(searchTerm.toLowerCase());
  });
  
  const handleExport = () => {
    // Generate CSV content
    const headers = ["Car", "Owner", "Location", "Status", "Date", "Rejection Note"];
    const csvContent = 
      headers.join(",") + 
      "\n" + 
      filteredListings.map(listing => {
        const carName = `${listing.make} ${listing.model}`;
        const ownerName = listing.owner 
          ? `${listing.owner.first_name} ${listing.owner.last_name}`
          : 'Unknown';
          
        return `"${carName}","${ownerName}","${listing.location}","${listing.status || ''}","${listing.date || ''}","${listing.rejection_note || ''}"`;
      }).join("\n");
      
    // Create download link
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `car-listings-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Car Listings</CardTitle>
          <CardDescription>Review and manage car listings</CardDescription>
        </div>
        <SearchExportHeader 
          searchTerm={searchTerm}
          handleSearch={handleSearch}
          handleExport={handleExport}
        />
      </CardHeader>
      <CardContent>
        <CarListingsTable
          listings={listings}
          filteredListings={filteredListings}
          isLoading={isLoading}
          processingIds={processingIds}
          handleApproveReject={handleApproveReject}
        />
      </CardContent>

      {/* Rejection Note Dialog */}
      <RejectionDialog
        rejectionDialogOpen={rejectionDialogOpen}
        setRejectionDialogOpen={setRejectionDialogOpen}
        rejectionNote={rejectionNote}
        setRejectionNote={setRejectionNote}
        handleSubmitRejection={handleSubmitRejection}
      />
    </Card>
  );
};

export default CarListingsTab;
