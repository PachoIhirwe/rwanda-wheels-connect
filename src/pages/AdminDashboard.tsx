import React, { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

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
  const { user, session } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const checkAdminRole = async () => {
      if (user) {
        const { data, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .single();

        if (error || !data) {
          toast({
            title: "Access Denied",
            description: "You do not have admin privileges",
            variant: "destructive"
          });
        }
      }
    };

    checkAdminRole();
  }, [user]);

  if (!session) {
    return <Navigate to="/auth" replace />;
  }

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
