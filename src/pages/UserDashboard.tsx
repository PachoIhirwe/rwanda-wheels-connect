
import { Navigate } from "react-router-dom";
import { useEffect } from "react";
import UserDashboardLayout from "@/components/layout/UserDashboardLayout";
import UserDashboardStats from "@/components/dashboard/UserDashboardStats";
import UserCarsGrid from "@/components/dashboard/UserCarsGrid";
import { useUserDashboard } from "@/hooks/useUserDashboard";
import { useAuth } from "@/providers/AuthProvider";

const UserDashboard = () => {
  const { user } = useAuth();
  const { cars, isLoading, stats, refreshDashboardData } = useUserDashboard();

  // Add effect to refresh data on component mount
  useEffect(() => {
    // Refresh data when component mounts
    if (user) {
      refreshDashboardData();
    }
  }, [user, refreshDashboardData]); // Added refreshDashboardData to dependency array

  if (!user) {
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
      
      <UserCarsGrid cars={cars} isLoading={isLoading} onRefresh={refreshDashboardData} />
    </UserDashboardLayout>
  );
};

export default UserDashboard;
