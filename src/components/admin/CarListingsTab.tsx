
import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
    fetchError,
    setRejectionNote,
    setRejectionDialogOpen,
    handleApproveReject,
    handleSubmitRejection,
    refreshListings
  } = useCarListings();
  
  // Add refresh on mount only
  useEffect(() => {
    console.log("CarListingsTab mounted, fetching data");
    refreshListings();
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
  
  const handleManualRefresh = () => {
    refreshListings(true);
    toast({
      title: "Refreshing",
      description: "Fetching latest car listings data"
    });
  };
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Car Listings</CardTitle>
          <CardDescription>Review and manage car listings</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={handleManualRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
          <SearchExportHeader 
            searchTerm={searchTerm}
            handleSearch={handleSearch}
            handleExport={handleExport}
          />
        </div>
      </CardHeader>
      <CardContent>
        {fetchError && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{fetchError}</AlertDescription>
          </Alert>
        )}
        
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
