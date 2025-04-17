
import { useState, useEffect, useCallback } from "react";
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

  // Create a memoized refresh function to avoid unnecessary rerenders
  const refreshData = useCallback(() => {
    console.log("Refreshing approvals data for tab:", activeTab);
    if (activeTab === 'cars') {
      fetchPendingCars();
    } else {
      fetchPendingBookings();
    }
  }, [activeTab, fetchPendingCars, fetchPendingBookings]);

  // Add refresh on mount
  useEffect(() => {
    console.log("ApprovalsTab mounted, fetching initial data");
    refreshData();
    
    // Set up interval to refresh data every 30 seconds
    const intervalId = setInterval(() => {
      console.log("Auto-refreshing approvals data");
      refreshData();
    }, 30000);
    
    return () => clearInterval(intervalId);
  }, [refreshData]);

  // Fetch data when tab changes
  useEffect(() => {
    console.log("Tab changed, fetching data for:", activeTab);
    refreshData();
  }, [activeTab, refreshData]);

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
              onRefresh={refreshData}
            />
          </TabsContent>
          
          {/* Booking Approvals Tab */}
          <TabsContent value="bookings" className="space-y-4">
            <BookingApprovalsTab 
              pendingBookings={pendingBookings}
              isLoading={isLoading}
              onRefresh={refreshData}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ApprovalsTab;
