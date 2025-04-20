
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
import { AlertCircle, RefreshCw, Database } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import CarListingsTable from "./car-listings/CarListingsTable";
import SearchExportHeader from "./car-listings/SearchExportHeader";
import RejectionDialog from "./car-listings/RejectionDialog";
import { useCarListings } from "@/hooks/useCarListings";
import { filterCarListings } from "@/utils/filterCarListings";

const CarListingsTab = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const [initialLoadStarted, setInitialLoadStarted] = useState(false);
  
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
  
  // Add delayed refresh on mount only
  useEffect(() => {
    if (!initialLoadStarted) {
      setInitialLoadStarted(true);
      console.log("CarListingsTab mounted, scheduling data fetch");
      
      // Add a slight delay before the initial fetch to ensure component is fully mounted
      const timer = setTimeout(() => {
        console.log("Executing initial fetch with delay");
        refreshListings();
      }, 800);
      
      return () => clearTimeout(timer);
    }
  }, [refreshListings, initialLoadStarted]);
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  // Filter listings using our utility function
  const filteredListings = filterCarListings(listings, searchTerm);
  
  // Track the data fetching attempts
  const [fetchAttempt, setFetchAttempt] = useState(0);
  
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
    setFetchAttempt(prev => prev + 1);
    refreshListings(true);
    toast({
      title: "Refreshing",
      description: "Fetching latest car listings data"
    });
  };
  
  // Debug panel to show what's happening with data fetching
  const showDebugPanel = fetchError || isLoading || listings.length === 0;
  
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
        
        {showDebugPanel && (
          <Alert variant="default" className="mb-4 bg-muted/50">
            <Database className="h-4 w-4" />
            <AlertDescription>
              <p><strong>Data Fetch Status:</strong> {isLoading ? 'Loading...' : fetchError ? 'Error' : listings.length === 0 ? 'No Data' : 'Success'}</p>
              <p><strong>Attempt:</strong> {fetchAttempt}</p>
              <p><strong>Items Found:</strong> {listings.length}</p>
              {listings.length > 0 && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm font-medium">Show sample data</summary>
                  <pre className="text-xs mt-2 p-2 bg-muted rounded-md overflow-auto max-h-40">
                    {JSON.stringify(listings[0], null, 2)}
                  </pre>
                </details>
              )}
            </AlertDescription>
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
