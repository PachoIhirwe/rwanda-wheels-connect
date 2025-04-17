
import { Navigate, useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback, useRef } from "react";
import UserDashboardLayout from "@/components/layout/UserDashboardLayout";
import UserDashboardStats from "@/components/dashboard/UserDashboardStats";
import UserCarsGrid from "@/components/dashboard/UserCarsGrid";
import { useUserDashboard } from "@/hooks/useUserDashboard";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/hooks/use-toast";

const UserDashboard = () => {
  const { user, session, refreshSession } = useAuth();
  const { cars, isLoading, stats, refreshDashboardData } = useUserDashboard();
  const [refreshAttempts, setRefreshAttempts] = useState(0);
  const [lastRefreshTime, setLastRefreshTime] = useState(0);
  const initialMount = useRef(true);
  const refreshInProgress = useRef(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Implement a controlled refresh function with error handling, rate limiting and debouncing
  const safeRefreshData = useCallback(async () => {
    // Prevent refreshing if already in progress
    if (refreshInProgress.current) {
      return;
    }
    
    // Prevent refreshing too frequently (60 second minimum between refreshes)
    const now = Date.now();
    if (now - lastRefreshTime < 60000 && lastRefreshTime > 0) {
      return;
    }
    
    if (refreshAttempts > 3) {
      toast({
        title: "Warning",
        description: "Having trouble refreshing data. Please try again later.",
        variant: "destructive",
      });
      return;
    }
    
    setLastRefreshTime(now);
    refreshInProgress.current = true;
    
    try {
      await refreshDashboardData();
    } catch (error) {
      console.error("Error refreshing dashboard data:", error);
      setRefreshAttempts(prev => prev + 1);
    } finally {
      refreshInProgress.current = false;
    }
  }, [refreshAttempts, refreshDashboardData, toast, lastRefreshTime]);
  
  // Session check and initial data load with better control flow
  useEffect(() => {
    if (!initialMount.current) {
      return;
    }
    
    if (session && user) {
      // First refresh session to ensure we have latest auth data
      const initializeDashboard = async () => {
        try {
          console.log("Initializing dashboard data");
          await refreshSession();
          
          // Small delay to let session updates propagate
          setTimeout(() => {
            // Only refresh data once on initial load
            safeRefreshData();
          }, 500);
        } catch (error) {
          console.error("Dashboard initialization error:", error);
        }
        
        initialMount.current = false;
      };
      
      initializeDashboard();
    }
    
    // Reset refresh attempts after 2 minutes
    const timeout = setTimeout(() => {
      setRefreshAttempts(0);
    }, 120000);
    
    return () => clearTimeout(timeout);
  }, [session, user, safeRefreshData, refreshSession]);

  // Handle unauthenticated users with improved navigation
  if (!session || !user) {
    console.log("No user/session in dashboard, redirecting to auth");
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
