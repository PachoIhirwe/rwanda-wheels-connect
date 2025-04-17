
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
      
      {listing.status === "pending" && (
        <>
          <Button 
            variant="outline" 
            size="sm" 
            className="h-8 w-8 p-0 text-green-700"
            onClick={() => handleApproveReject(listing.id, true)}
            disabled={processingIds.includes(listing.id)}
            title="Approve listing"
          >
            {processingIds.includes(listing.id) ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle className="h-4 w-4" />
            )}
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="h-8 w-8 p-0 text-red-700"
            onClick={() => handleApproveReject(listing.id, false)}
            disabled={processingIds.includes(listing.id)}
            title="Reject listing"
          >
            {processingIds.includes(listing.id) ? (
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
