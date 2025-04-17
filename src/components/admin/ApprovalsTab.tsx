
import { useState, useEffect } from "react";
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
import { useCarApprovals, useBookingApprovals } from "@/hooks/useAdminApprovals";

const ApprovalsTab = () => {
  const [activeTab, setActiveTab] = useState<'cars' | 'bookings'>('cars');
  const { pendingCars, isLoading: carsLoading, fetchPendingCars } = useCarApprovals();
  const { pendingBookings, isLoading: bookingsLoading, fetchPendingBookings } = useBookingApprovals();

  // Fetch data on component mount
  useEffect(() => {
    // Initial data fetch
    if (activeTab === 'cars') {
      fetchPendingCars();
    } else {
      fetchPendingBookings();
    }
  }, []);

  // Fetch data when tab changes
  useEffect(() => {
    if (activeTab === 'cars') {
      fetchPendingCars();
    } else {
      fetchPendingBookings();
    }
  }, [activeTab]);

  const isLoading = activeTab === 'cars' ? carsLoading : bookingsLoading;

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
