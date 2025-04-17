
import React, { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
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
import DatabaseCleanupButton from "@/components/admin/DatabaseCleanupButton";

const AdminDashboard = () => {
  const { user, session } = useAuth();
  const { toast } = useToast();
  const { tab } = useParams<{ tab?: string }>();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const activeTab = tab || "listings";

  useEffect(() => {
    const checkAdminRole = async () => {
      if (user && session) {
        try {
          console.log("Checking admin privileges with session:", session.access_token);
          
          // Call the is-admin edge function to check if the user is an admin
          const response = await supabase.functions.invoke('is-admin', {
            method: 'POST',
            body: {}
          });
          
          console.log("Admin check response:", response);
          
          if (response.error) {
            console.error("Error checking admin role:", response.error);
            toast({
              title: "Access Denied",
              description: `Error checking admin privileges: ${response.error.message || 'Unknown error'}`,
              variant: "destructive"
            });
            setIsAdmin(false);
          } else {
            // Check the isAdmin flag in the response
            const isAdminUser = !!response.data?.isAdmin;
            setIsAdmin(isAdminUser);
            
            if (!isAdminUser) {
              console.error("User is not recognized as admin:", response.data?.debug);
              toast({
                title: "Access Denied",
                description: "You do not have admin privileges",
                variant: "destructive"
              });
            } else {
              console.log("Admin privileges confirmed for user:", user.email);
            }
          }
        } catch (error) {
          console.error("Exception checking admin role:", error);
          setIsAdmin(false);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsAdmin(false);
        setIsLoading(false);
      }
    };

    checkAdminRole();
  }, [user, session, toast]);

  // Redirect to admin login page if not logged in
  if (!session) {
    return <Navigate to="/admin-login" replace />;
  }

  // Show loading state while checking admin status
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  // Redirect to admin login if not an admin
  if (isAdmin === false) {
    return <Navigate to="/admin-login" replace />;
  }

  return (
    <AdminLayout>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back. Here's an overview of the platform.
          </p>
        </div>
        <DatabaseCleanupButton />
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
      <Tabs defaultValue={activeTab} value={activeTab} className="mb-8">
        <TabsList className="mb-4">
          <TabsTrigger value="listings">Recent Listings</TabsTrigger>
          <TabsTrigger value="bookings">Recent Bookings</TabsTrigger>
          <TabsTrigger value="settings">Fee Settings</TabsTrigger>
          <TabsTrigger value="verification">User Verification</TabsTrigger>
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
        
        {/* User Verification Tab */}
        <TabsContent value="verification">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">User Verification Pending</h3>
            <p className="text-muted-foreground mb-4">
              This tab will show users waiting for ID and license verification. 
              Implementation will be completed in the next phase.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default AdminDashboard;
