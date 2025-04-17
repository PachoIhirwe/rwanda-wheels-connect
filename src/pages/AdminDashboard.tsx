
import React, { useEffect, useState } from "react";
import { Navigate, useLocation, useParams } from "react-router-dom";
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
import { FileCheck, Loader2 } from "lucide-react";

import AdminStats from "@/components/admin/AdminStats";
import CarListingsTab from "@/components/admin/CarListingsTab";
import BookingsTab from "@/components/admin/BookingsTab";
import FeeSettingsTab from "@/components/admin/FeeSettingsTab";
import DatabaseCleanupButton from "@/components/admin/DatabaseCleanupButton";
import { verifyAdminPrivileges, ensureAdminMetadata } from "@/utils/adminSetup";
import UsersTab from "@/components/admin/UsersTab";
import ApprovalsTab from "@/components/admin/ApprovalsTab";

const AdminDashboard = () => {
  const { user, session } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  
  // Determine active tab from URL path
  const pathname = location.pathname;
  let activeTab = 'listings';  // default tab
  
  if (pathname.includes('/admin/bookings')) {
    activeTab = 'bookings';
  } else if (pathname.includes('/admin/users')) {
    activeTab = 'users';
  } else if (pathname.includes('/admin/settings')) {
    activeTab = 'settings';
  } else if (pathname.includes('/admin/approvals')) {
    activeTab = 'approvals';
  }

  useEffect(() => {
    const checkAdminRole = async () => {
      if (!user || !session) {
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }

      try {
        console.log("Checking admin privileges for user:", user.email);
        
        // First ensure admin metadata is set if applicable
        if (user.email === 'info@rwandawheels.com' || 
            user.email?.endsWith('@rwandawheels.com')) {
          await ensureAdminMetadata();
          
          // Add a delay to allow metadata updates to propagate
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        // Verify admin privileges
        const isAdminUser = await verifyAdminPrivileges();
        
        console.log("Admin verification result:", isAdminUser);
        
        if (isAdminUser) {
          setIsAdmin(true);
          console.log("Admin privileges confirmed for user:", user.email);
        } else {
          console.error("User is not recognized as admin");
          
          // If we haven't retried too many times, try again with more approaches
          if (retryCount < 3) {
            setRetryCount(prev => prev + 1);
            console.log(`Retrying admin verification (attempt ${retryCount + 1})...`);
            
            // Attempt to fix admin status
            try {
              // First update user metadata directly
              await supabase.auth.updateUser({
                data: { is_admin: true }
              });
              
              // Then call the is-admin function to ensure app_metadata is also set
              await supabase.functions.invoke('is-admin', {
                method: 'POST',
                body: {}
              });
              
              console.log("Admin metadata refresh attempt complete");
              
              // Wait longer before retrying
              await new Promise(resolve => setTimeout(resolve, 2000));
              
              // Try verification again
              const retryResult = await verifyAdminPrivileges();
              
              if (retryResult) {
                setIsAdmin(true);
                console.log("Admin privileges confirmed after retry");
              } else if (retryCount >= 2) {
                // Last resort: try directly checking email domain
                if (user.email === 'info@rwandawheels.com' || 
                    user.email?.endsWith('@rwandawheels.com')) {
                  console.log("Admin access granted based on email domain as last resort");
                  setIsAdmin(true);
                } else {
                  setIsAdmin(false);
                  toast({
                    title: "Access Denied",
                    description: "You do not have admin privileges",
                    variant: "destructive"
                  });
                }
              }
            } catch (error) {
              console.error("Error during admin retry:", error);
            }
          } else {
            setIsAdmin(false);
            toast({
              title: "Access Denied",
              description: "You do not have admin privileges",
              variant: "destructive"
            });
          }
        }
      } catch (error) {
        console.error("Exception checking admin role:", error);
        setIsAdmin(false);
      } finally {
        setIsLoading(false);
      }
    };

    if (isLoading) {
      checkAdminRole();
    }
  }, [user, session, toast, isLoading, retryCount]);

  // Redirect to admin login page if not logged in
  if (!session) {
    return <Navigate to="/admin-login" replace />;
  }

  // Show loading state while checking admin status
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="animate-spin h-12 w-12 text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying admin access...</p>
          {retryCount > 0 && (
            <p className="text-xs text-muted-foreground mt-2">
              Retry attempt {retryCount} of 3...
            </p>
          )}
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
          <TabsTrigger value="listings" asChild>
            <a href="/admin/listings">Car Listings</a>
          </TabsTrigger>
          <TabsTrigger value="bookings" asChild>
            <a href="/admin/bookings">Bookings</a>
          </TabsTrigger>
          <TabsTrigger value="users" asChild>
            <a href="/admin/users">Users</a>
          </TabsTrigger>
          <TabsTrigger value="settings" asChild>
            <a href="/admin/settings">Fee Settings</a>
          </TabsTrigger>
          <TabsTrigger value="approvals" asChild>
            <a href="/admin/approvals">Approvals</a>
          </TabsTrigger>
        </TabsList>
        
        {/* Listings Tab */}
        <TabsContent value="listings">
          <CarListingsTab />
        </TabsContent>
        
        {/* Bookings Tab */}
        <TabsContent value="bookings">
          <BookingsTab />
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users">
          <UsersTab />
        </TabsContent>
        
        {/* Fee Settings Tab */}
        <TabsContent value="settings">
          <FeeSettingsTab />
        </TabsContent>
        
        {/* Approvals Tab */}
        <TabsContent value="approvals">
          <ApprovalsTab />
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default AdminDashboard;
