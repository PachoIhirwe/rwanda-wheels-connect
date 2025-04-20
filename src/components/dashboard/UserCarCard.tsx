
import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface UserCar {
  id: string;
  make: string;
  model: string;
  location: string;
  price_per_day: number;
  available: boolean | null;
  status?: string;
  image_url: string;
  year: number;
  created_at: string;
  updated_at: string;
  rejection_note?: string;
}

interface UserCarCardProps {
  car: UserCar;
  onRefresh?: () => void;
}

const UserCarCard = ({ car, onRefresh }: UserCarCardProps) => {
  const { toast } = useToast();
  const [localCarStatus, setLocalCarStatus] = useState<string | undefined>(car.status || (car.available === true ? 'approved' : (car.available === false ? 'rejected' : 'pending')));
  
  const syncCarStatus = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('cars')
        .select('available, status, rejection_note, updated_at')
        .eq('id', car.id)
        .single();
      
      if (!error && data) {
        // Use status field first, fall back to available if status isn't set
        const newStatus = data.status || 
          (data.available === true ? 'approved' : 
           (data.available === false ? 'rejected' : 'pending'));
        
        if (newStatus !== localCarStatus) {
          console.log(`Car ${car.id} status changed from ${localCarStatus} to ${newStatus}`);
          setLocalCarStatus(newStatus);
          
          if (newStatus === 'approved' && localCarStatus !== 'approved') {
            toast({
              title: "Car Approved",
              description: "Your car listing has been approved and is now available for rent",
            });
            
            if (onRefresh) {
              onRefresh();
            }
          }
        }
      }
    } catch (error) {
      console.error("Error fetching latest car status:", error);
    }
  }, [car.id, localCarStatus, toast, onRefresh]);
  
  useEffect(() => {
    syncCarStatus();
    
    // Check for updates more frequently
    const intervalId = setInterval(() => {
      syncCarStatus();
    }, 5000); // Check every 5 seconds for better responsiveness
    
    return () => clearInterval(intervalId);
  }, [syncCarStatus]);
  
  useEffect(() => {
    // Update local state if the parent passes new data
    const newStatus = car.status || 
          (car.available === true ? 'approved' : 
           (car.available === false ? 'rejected' : 'pending'));
           
    if (newStatus !== localCarStatus) {
      setLocalCarStatus(newStatus);
    }
  }, [car.status, car.available, localCarStatus]);
  
  const getStatusBadge = (status: string | undefined) => {
    switch (status) {
      case "approved":
        return <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50 absolute top-2 right-2">Active</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-50 text-red-700 hover:bg-red-50 absolute top-2 right-2">Rejected</Badge>;
      case "pending":
      default:
        return <Badge variant="outline" className="bg-yellow-50 text-amber-700 hover:bg-yellow-50 absolute top-2 right-2">Pending Approval</Badge>;
    }
  };

  const handleViewBookings = () => {
    toast({
      title: "Feature coming soon",
      description: "Booking management will be available soon"
    });
  };

  const handleEditDetails = () => {
    toast({
      title: "Feature coming soon",
      description: "Car editing will be available soon"
    });
    
    if (onRefresh) {
      onRefresh();
    }
  };
  
  return (
    <Card className="overflow-hidden">
      <div className="aspect-video w-full relative">
        <img 
          src={car.image_url || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1470&auto=format&fit=crop"} 
          alt={`${car.make} ${car.model}`} 
          className="w-full h-full object-cover"
        />
        {getStatusBadge(localCarStatus)}
      </div>
      <CardHeader>
        <CardTitle>{car.make} {car.model} {car.year}</CardTitle>
        <CardDescription>RWF {car.price_per_day.toLocaleString()} per day</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div>
            <p className="text-sm text-muted-foreground">Location</p>
            <p>{car.location}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Last Updated</p>
            <p>{new Date(car.updated_at).toLocaleDateString()}</p>
          </div>
        </div>
        {localCarStatus === 'rejected' && car.rejection_note && (
          <div className="mt-2 p-3 bg-red-50 rounded-md border border-red-100">
            <p className="text-sm font-medium text-red-700 mb-1">Rejection Reason:</p>
            <p className="text-sm text-red-600">{car.rejection_note}</p>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <div className="flex justify-between w-full">
          <Button 
            variant="outline"
            onClick={handleEditDetails}
          >
            Edit Details
          </Button>
          <Button 
            variant="default"
            onClick={handleViewBookings}
          >
            View Bookings
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default UserCarCard;
