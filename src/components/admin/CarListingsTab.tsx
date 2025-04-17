
import React, { useState, useEffect } from "react";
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
import { useCarListings } from "@/hooks/useCarListings";
import { filterCarListings } from "@/utils/filterCarListings";

const CarListingsTab = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  
  // Use our custom hook for data fetching and state management
  const {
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
  } = useCarListings();
  
  // Add refresh on mount and when tab becomes visible
  useEffect(() => {
    console.log("CarListingsTab mounted, fetching data");
    refreshListings();
    
    // Set up interval to refresh data every 30 seconds
    const intervalId = setInterval(() => {
      console.log("Auto-refreshing car listings data");
      refreshListings();
    }, 30000);
    
    return () => clearInterval(intervalId);
  }, [refreshListings]);
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  // Filter listings using our utility function
  const filteredListings = filterCarListings(listings, searchTerm);
  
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
