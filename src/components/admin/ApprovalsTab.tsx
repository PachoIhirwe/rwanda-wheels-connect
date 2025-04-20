
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CarApprovalsTab from "./CarApprovalsTab";
import BookingApprovalsTab from "./BookingApprovalsTab";
import ApprovalLogs from "./ApprovalLogs";
import { useCarApprovals, useBookingApprovals } from "@/hooks/useAdminApprovals";

const ApprovalsTab = () => {
  const [activeTab, setActiveTab] = useState<'cars' | 'bookings' | 'logs'>('cars');
  const { pendingCars, isLoading: carsLoading, fetchPendingCars } = useCarApprovals();
  const { pendingBookings, isLoading: bookingsLoading, fetchPendingBookings } = useBookingApprovals();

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
          onValueChange={(value) => setActiveTab(value as 'cars' | 'bookings' | 'logs')}
          className="space-y-4"
        >
          <TabsList>
            <TabsTrigger value="cars">
              Car Listing Approvals
            </TabsTrigger>
            <TabsTrigger value="bookings">
              Booking Approvals
            </TabsTrigger>
            <TabsTrigger value="logs">
              Approval Logs
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="cars" className="space-y-4">
            <CarApprovalsTab 
              pendingCars={pendingCars}
              isLoading={carsLoading}
              onRefresh={fetchPendingCars}
            />
          </TabsContent>
          
          <TabsContent value="bookings" className="space-y-4">
            <BookingApprovalsTab 
              pendingBookings={pendingBookings}
              isLoading={bookingsLoading}
              onRefresh={fetchPendingBookings}
            />
          </TabsContent>

          <TabsContent value="logs" className="space-y-4">
            <ApprovalLogs />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ApprovalsTab;
