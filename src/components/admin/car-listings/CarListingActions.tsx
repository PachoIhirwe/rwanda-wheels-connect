
import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, CheckCircle, Loader2, XCircle } from "lucide-react";
import { CarListing } from "@/types/admin";

interface CarListingActionsProps {
  listing: CarListing;
  processingIds: string[];
  handleApproveReject: (id: string, approve: boolean) => void;
}

const CarListingActions = ({ 
  listing, 
  processingIds, 
  handleApproveReject 
}: CarListingActionsProps) => {
  const isProcessing = processingIds.includes(listing.id);
  
  // Clearly identify when a car should show approve/reject buttons
  // A car is pending if its status is pending OR available is null
  const isPending = listing.status === "pending" || listing.available === null;
  
  return (
    <div className="flex space-x-2">
      <Button 
        variant="outline" 
        size="sm" 
        className="h-8 w-8 p-0"
        title="View details"
        onClick={() => window.open(`/car/${listing.id}`, '_blank')}
      >
        <ArrowUpRight className="h-4 w-4" />
      </Button>
      
      {/* Only show approve/reject buttons for pending listings */}
      {isPending && (
        <>
          <Button 
            variant="outline" 
            size="sm" 
            className="h-8 w-8 p-0 bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
            onClick={() => handleApproveReject(listing.id, true)}
            disabled={isProcessing}
            title="Approve listing"
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle className="h-4 w-4" />
            )}
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="h-8 w-8 p-0 bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
            onClick={() => handleApproveReject(listing.id, false)}
            disabled={isProcessing}
            title="Reject listing"
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
          </Button>
        </>
      )}
    </div>
  );
};

export default CarListingActions;
