
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Car, Calendar } from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import CarApprovalsTab from "./CarApprovalsTab";
import BookingApprovalsTab from "./BookingApprovalsTab";

interface Profile {
  first_name: string;
  last_name: string;
  email: string;
}

interface CarListing {
  id: string;
  make: string;
  model: string;
  year: number;
  owner_id: string;
  created_at: string;
  image_url: string | null;
  price_per_day: number;
  location: string;
  available: boolean | null;
  owner: Profile | null;
}

interface BookingRequest {
  id: string;
  car_id: string;
  renter_id: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
  created_at: string;
  car: {
    make: string;
    model: string;
    year: number;
    image_url: string | null;
  };
  renter: Profile | null;
}

const ApprovalsTab = () => {
  const [activeTab, setActiveTab] = useState<'cars' | 'bookings'>('cars');
  const [pendingCars, setPendingCars] = useState<CarListing[]>([]);
  const [pendingBookings, setPendingBookings] = useState<BookingRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (activeTab === 'cars') {
      fetchPendingCars();
    } else {
      fetchPendingBookings();
    }
  }, [activeTab]);

  const fetchPendingCars = async () => {
    setIsLoading(true);
    try {
      // Get cars with available=null (pending approval)
      const { data, error } = await supabase
        .from('cars')
        .select(`
          *,
          owner:profiles!cars_owner_id_fkey (
            first_name,
            last_name,
            email
          )
        `)
        .is('available', null)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform the data to ensure owner property is properly typed
      const transformedData: CarListing[] = data.map(car => {
        let owner: Profile | null = null;
        
        // Safely check if owner exists and is a valid object
        if (car.owner && 
            typeof car.owner === 'object' && 
            car.owner !== null &&
            !('error' in car.owner)) {
          owner = {
            first_name: car.owner.first_name || '',
            last_name: car.owner.last_name || '',
            email: car.owner.email || ''
          };
        }
          
        return {
          ...car,
          owner,
          image_url: car.image_url || null
        } as CarListing;
      });
      
      setPendingCars(transformedData);
    } catch (error) {
      console.error('Error fetching pending car listings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPendingBookings = async () => {
    setIsLoading(true);
    try {
      // Get bookings with status=pending
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          car:cars (
            make,
            model,
            year,
            image_url
          ),
          renter:profiles!bookings_renter_id_fkey (
            first_name,
            last_name,
            email
          )
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform the data to ensure renter property is properly typed
      const transformedData: BookingRequest[] = data.map(booking => {
        let renter: Profile | null = null;
        
        // Safely check if renter exists and is a valid object
        if (booking.renter && 
            typeof booking.renter === 'object' && 
            booking.renter !== null &&
            !('error' in booking.renter)) {
          renter = {
            first_name: booking.renter.first_name || '',
            last_name: booking.renter.last_name || '',
            email: booking.renter.email || ''
          };
        }
          
        return {
          ...booking,
          renter,
          car: {
            ...booking.car,
            image_url: booking.car?.image_url || null
          }
        } as BookingRequest;
      });
      
      setPendingBookings(transformedData);
    } catch (error) {
      console.error('Error fetching pending bookings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Approval Requests</CardTitle>
        <CardDescription>
          Manage pending car listings and booking requests
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs 
          value={activeTab} 
          onValueChange={(value) => setActiveTab(value as 'cars' | 'bookings')}
          className="space-y-4"
        >
          <TabsList>
            <TabsTrigger value="cars" className="flex items-center gap-2">
              <Car className="h-4 w-4" />
              Car Listing Approvals
            </TabsTrigger>
            <TabsTrigger value="bookings" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Booking Approvals
            </TabsTrigger>
          </TabsList>
          
          {/* Car Listings Approval Tab */}
          <TabsContent value="cars" className="space-y-4">
            <CarApprovalsTab 
              pendingCars={pendingCars}
              isLoading={isLoading}
              onRefresh={fetchPendingCars}
            />
          </TabsContent>
          
          {/* Booking Approvals Tab */}
          <TabsContent value="bookings" className="space-y-4">
            <BookingApprovalsTab 
              pendingBookings={pendingBookings}
              isLoading={isLoading}
              onRefresh={fetchPendingBookings}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ApprovalsTab;
