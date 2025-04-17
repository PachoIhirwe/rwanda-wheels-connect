
import { Navigate, useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import UserDashboardLayout from "@/components/layout/UserDashboardLayout";
import UserDashboardStats from "@/components/dashboard/UserDashboardStats";
import UserCarsGrid from "@/components/dashboard/UserCarsGrid";
import { useUserDashboard } from "@/hooks/useUserDashboard";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/hooks/use-toast";

const UserDashboard = () => {
  const { user, session } = useAuth();
  const { cars, isLoading, stats, refreshDashboardData } = useUserDashboard();
  const [refreshAttempts, setRefreshAttempts] = useState(0);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Implement a controlled refresh function with error handling and rate limiting
  const safeRefreshData = useCallback(async () => {
    if (refreshAttempts > 3) {
      toast({
        title: "Warning",
        description: "Having trouble refreshing data. Please try again later.",
        variant: "destructive", // Changed from "warning" to "destructive" as it's a valid variant
      });
      return;
    }
    
    try {
      await refreshDashboardData();
    } catch (error) {
      console.error("Error refreshing dashboard data:", error);
      setRefreshAttempts(prev => prev + 1);
    }
  }, [refreshAttempts, refreshDashboardData, toast]);
  
  // Add effect to refresh data on component mount with proper session check
  useEffect(() => {
    if (session && user) {
      safeRefreshData();
      
      // Reset refresh attempts after 1 minute
      const timeout = setTimeout(() => {
        setRefreshAttempts(0);
      }, 60000);
      
      return () => clearTimeout(timeout);
    }
  }, [session, user, safeRefreshData]);

  // Handle unauthenticated users
  if (!session || !user) {
    return <Navigate to="/auth" replace />;
  }
  
  return (
    <UserDashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Car Owner Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your car listings and bookings
        </p>
      </div>
      
      {cars.length > 0 && <UserDashboardStats stats={stats} />}
      
      <UserCarsGrid 
        cars={cars} 
        isLoading={isLoading} 
        onRefresh={safeRefreshData} 
      />
    </UserDashboardLayout>
  );
};

export default UserDashboard;
