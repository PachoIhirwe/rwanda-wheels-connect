
import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import CarListingActions from "./CarListingActions";
import { CarListing } from "../../../types/admin";

interface CarListingsTableProps {
  listings: CarListing[];
  filteredListings: CarListing[];
  isLoading: boolean;
  processingIds: string[];
  handleApproveReject: (id: string, approve: boolean) => void;
}

const CarListingsTable = ({
  listings,
  filteredListings,
  isLoading,
  processingIds,
  handleApproveReject,
}: CarListingsTableProps) => {
  
  const getStatusBadge = (status: string | undefined) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-50 text-amber-700 hover:bg-yellow-50">Pending</Badge>;
      case "approved":
        return <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50">Approved</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-50 text-red-700 hover:bg-red-50">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status || "Unknown"}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Car</TableHead>
          <TableHead>Owner</TableHead>
          <TableHead>Location</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Notes</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filteredListings.length === 0 ? (
          <TableRow>
            <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
              No car listings found
            </TableCell>
          </TableRow>
        ) : (
          filteredListings.map((listing) => (
            <TableRow key={listing.id}>
              <TableCell>{`${listing.make} ${listing.model}`}</TableCell>
              <TableCell>
                {listing.owner 
                  ? `${listing.owner.first_name} ${listing.owner.last_name}`
                  : 'Unknown'}
              </TableCell>
              <TableCell>{listing.location}</TableCell>
              <TableCell>{getStatusBadge(listing.status)}</TableCell>
              <TableCell>{listing.date || new Date(listing.created_at).toLocaleDateString()}</TableCell>
              <TableCell>
                {listing.rejection_note ? (
                  <span className="text-sm text-muted-foreground">{listing.rejection_note}</span>
                ) : listing.status === "rejected" ? (
                  <span className="text-sm text-muted-foreground italic">No reason provided</span>
                ) : null}
              </TableCell>
              <TableCell>
                <CarListingActions 
                  listing={listing}
                  processingIds={processingIds}
                  handleApproveReject={handleApproveReject}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
};

export default CarListingsTable;
