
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
  const [lastRefreshTime, setLastRefreshTime] = useState(0);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Implement a controlled refresh function with error handling, rate limiting and debouncing
  const safeRefreshData = useCallback(async () => {
    // Prevent refreshing too frequently (30 second minimum between refreshes)
    const now = Date.now();
    if (now - lastRefreshTime < 30000 && lastRefreshTime > 0) {
      return;
    }
    
    if (refreshAttempts > 3) {
      toast({
        title: "Warning",
        description: "Having trouble refreshing data. Please try again later.",
        variant: "destructive", // Changed from "warning" to "destructive" as it's a valid variant
      });
      return;
    }
    
    setLastRefreshTime(now);
    
    try {
      await refreshDashboardData();
    } catch (error) {
      console.error("Error refreshing dashboard data:", error);
      setRefreshAttempts(prev => prev + 1);
    }
  }, [refreshAttempts, refreshDashboardData, toast, lastRefreshTime]);
  
  // Add effect to refresh data on component mount with proper session check
  // Modify to reduce frequent refreshes
  useEffect(() => {
    let isMounted = true;
    
    if (session && user && isMounted) {
      // Only refresh on initial load
      if (lastRefreshTime === 0) {
        safeRefreshData();
      }
      
      // Reset refresh attempts after 1 minute
      const timeout = setTimeout(() => {
        if (isMounted) {
          setRefreshAttempts(0);
        }
      }, 60000);
      
      return () => {
        isMounted = false;
        clearTimeout(timeout);
      };
    }
  }, [session, user, safeRefreshData, lastRefreshTime]);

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
