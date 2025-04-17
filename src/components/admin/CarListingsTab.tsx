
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  ArrowUpRight, 
  FileDown, 
  CheckCircle, 
  XCircle, 
  Loader2 
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface CarListing {
  id: string;
  car: string;
  owner: string;
  location: string;
  status: string;
  date: string;
  make?: string;
  model?: string;
  rejection_note?: string;
}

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
        `)
        .order('created_at', { ascending: false });
      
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
        
        formattedListings.push({
          id: car.id,
          car: `${car.make} ${car.model}`,
          make: car.make,
          model: car.model,
          owner: ownerData ? `${ownerData.first_name} ${ownerData.last_name}` : 'Unknown',
          location: car.location,
          status: car.available === null ? "pending" : car.available ? "approved" : "rejected",
          date: new Date(car.created_at).toISOString().split('T')[0],
          rejection_note: car.rejection_note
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
  const filteredListings = listings.filter(listing => 
    listing.car.toLowerCase().includes(searchTerm.toLowerCase()) ||
    listing.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
    listing.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-50 text-amber-700 hover:bg-yellow-50">Pending</Badge>;
      case "approved":
        return <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50">Approved</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-50 text-red-700 hover:bg-red-50">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  const handleExport = () => {
    // Generate CSV content
    const headers = ["Car", "Owner", "Location", "Status", "Date", "Rejection Note"];
    const csvContent = 
      headers.join(",") + 
      "\n" + 
      filteredListings.map(listing => 
        `"${listing.car}","${listing.owner}","${listing.location}","${listing.status}","${listing.date}","${listing.rejection_note || ""}"`
      ).join("\n");
      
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
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search listings..."
              className="pl-8 w-[200px]"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <Button variant="outline" size="sm" className="h-9" onClick={handleExport}>
            <FileDown className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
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
                    <TableCell>{listing.car}</TableCell>
                    <TableCell>{listing.owner}</TableCell>
                    <TableCell>{listing.location}</TableCell>
                    <TableCell>{getStatusBadge(listing.status)}</TableCell>
                    <TableCell>{listing.date}</TableCell>
                    <TableCell>
                      {listing.rejection_note ? (
                        <span className="text-sm text-muted-foreground">{listing.rejection_note}</span>
                      ) : listing.status === "rejected" ? (
                        <span className="text-sm text-muted-foreground italic">No reason provided</span>
                      ) : null}
                    </TableCell>
                    <TableCell>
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
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>

      {/* Rejection Note Dialog */}
      <Dialog open={rejectionDialogOpen} onOpenChange={setRejectionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Car Listing</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this listing. This will be visible to the car owner.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Explain why this listing is being rejected..."
            value={rejectionNote}
            onChange={(e) => setRejectionNote(e.target.value)}
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectionDialogOpen(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={handleSubmitRejection}
              disabled={!rejectionNote.trim()}
            >
              Reject Listing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default CarListingsTab;
