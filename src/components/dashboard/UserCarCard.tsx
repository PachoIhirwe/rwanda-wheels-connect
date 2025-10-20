
import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Check, Loader2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface UserCar {
  id: string;
  make: string;
  model: string;
  location: string;
  price_per_day: number;
  available: boolean | null;
  images: string[];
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
  const [localStatus, setLocalStatus] = useState<'pending' | 'approved' | 'rejected'>(
    car.available === null ? 'pending' : car.available ? 'approved' : 'rejected'
  );

  const syncCarStatus = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('cars')
        .select('available, rejection_note, updated_at')
        .eq('id', car.id)
        .single();
      
      if (error) {
        console.error("Error fetching car status:", error);
        return;
      }

      if (data) {
        const newStatus = data.available === null ? 'pending' : 
                         data.available ? 'approved' : 'rejected';
        
        if (newStatus !== localStatus) {
          setLocalStatus(newStatus);
          if (onRefresh) {
            onRefresh();
          }
        }
      }
    } catch (error) {
      console.error("Error syncing car status:", error);
    }
  }, [car.id, localStatus, onRefresh]);

  useEffect(() => {
    // Sync on mount
    syncCarStatus();
    
    // Set up polling interval
    const intervalId = setInterval(syncCarStatus, 5000);
    
    return () => clearInterval(intervalId);
  }, [syncCarStatus]);

  const getStatusBadge = () => {
    switch (localStatus) {
      case "approved":
        return <Badge variant="outline" className="bg-green-50 text-green-700">Active</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-50 text-red-700">Rejected</Badge>;
      default:
        return <Badge variant="outline" className="bg-yellow-50 text-amber-700">Pending Approval</Badge>;
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="aspect-video w-full relative">
        <img 
          src={(car.images && car.images.length > 0) ? car.images[0] : "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1470&auto=format&fit=crop"} 
          alt={`${car.make} ${car.model}`} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2">
          {getStatusBadge()}
        </div>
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
        
        {localStatus === 'rejected' && car.rejection_note && (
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
            onClick={() => onRefresh?.()}
          >
            Edit Details
          </Button>
          <Button 
            variant="default"
            onClick={() => onRefresh?.()}
          >
            View Bookings
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default UserCarCard;
