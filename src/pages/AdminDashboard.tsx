
import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import AdminLayout from "@/components/layout/AdminLayout";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { FileCheck } from "lucide-react";

import AdminStats from "@/components/admin/AdminStats";
import CarListingsTab from "@/components/admin/CarListingsTab";
import BookingsTab from "@/components/admin/BookingsTab";
import FeeSettingsTab from "@/components/admin/FeeSettingsTab";

const AdminDashboard = () => {
  const location = useLocation();
  const path = location.pathname;
  
  // Determine active tab based on URL path
  const getDefaultTab = () => {
    if (path.includes("/admin/cars")) return "listings";
    if (path.includes("/admin/bookings")) return "bookings";
    if (path.includes("/admin/settings")) return "settings";
    return "listings"; // Default tab
  };

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back. Here's an overview of the platform.
        </p>
      </div>
      
      {/* Alert for agreement policies */}
      <Alert className="mb-6 border-primary/20 bg-primary/5">
        <FileCheck className="h-4 w-4 text-primary" />
        <AlertTitle>In-Person Agreement Required</AlertTitle>
        <AlertDescription>
          Car owners and renters are required to sign an in-person agreement before any rental transaction.
          This helps ensure clear documentation of vehicle condition and clarifies damage responsibilities.
        </AlertDescription>
      </Alert>
      
      {/* Stats Overview */}
      <AdminStats />
      
      {/* Tabs content */}
      <Tabs defaultValue={getDefaultTab()} className="mb-8">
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
