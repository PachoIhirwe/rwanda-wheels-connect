
import React from "react";
import AdminLayout from "@/components/layout/AdminLayout";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import AdminStats from "@/components/admin/AdminStats";
import CarListingsTab from "@/components/admin/CarListingsTab";
import BookingsTab from "@/components/admin/BookingsTab";
import FeeSettingsTab from "@/components/admin/FeeSettingsTab";

// Mock data for charts
const revenueData = [
  { month: "Jan", amount: 2500000 },
  { month: "Feb", amount: 3100000 },
  { month: "Mar", amount: 4200000 },
  { month: "Apr", amount: 4800000 },
  { month: "May", amount: 5500000 },
  { month: "Jun", amount: 6700000 },
];

const AdminDashboard = () => {
  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back. Here's an overview of the platform.
        </p>
      </div>
      
      {/* Stats Overview */}
      <AdminStats />
      
      {/* Tabs content */}
      <Tabs defaultValue="listings" className="mb-8">
        <TabsList className="mb-4">
          <TabsTrigger value="listings">Recent Listings</TabsTrigger>
          <TabsTrigger value="bookings">Recent Bookings</TabsTrigger>
          <TabsTrigger value="settings">Fee Settings</TabsTrigger>
        </TabsList>
        
        {/* Listings Tab */}
        <TabsContent value="listings">
          <CarListingsTab />
        </TabsContent>
        
        {/* Bookings Tab */}
        <TabsContent value="bookings">
          <BookingsTab />
        </TabsContent>
        
        {/* Fee Settings Tab */}
        <TabsContent value="settings">
          <FeeSettingsTab />
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default AdminDashboard;
