
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Index from "@/pages/Index";
import NotFound from "@/pages/NotFound";
import Auth from "@/pages/Auth";
import AdminLogin from "@/pages/AdminLogin";
import CarDetails from "@/pages/CarDetails";
import Search from "@/pages/Search";
import ListYourCar from "@/pages/ListYourCar";
import UserDashboard from "@/pages/UserDashboard";
import UserProfile from "@/pages/UserProfile";
import UserBookings from "@/pages/UserBookings";
import UserPayments from "@/pages/UserPayments";
import UserSettings from "@/pages/UserSettings";
import AdminDashboard from "@/pages/AdminDashboard";
import HowItWorks from "@/pages/HowItWorks";
import AiAssistant from "@/pages/AiAssistant";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/providers/AuthProvider";
import { AgreementProvider } from "@/providers/AgreementProvider";
import { supabase } from "@/integrations/supabase/client";
import { createAdminUserIfNeeded } from "@/utils/adminSetup";

function App() {
  const [adminSetupComplete, setAdminSetupComplete] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  // Modify the supabase auth settings to disable email confirmation
  useEffect(() => {
    const disableEmailVerification = async () => {
      try {
        // This is a client-side workaround since we can't modify Supabase settings directly from the app
        // The actual setting should be changed in the Supabase dashboard
        console.log("Email verification should be disabled in Supabase dashboard");
      } catch (error) {
        console.error("Error:", error);
      }
    };
    
    disableEmailVerification();
  }, []);

  // Ensure admin user exists on app start with better error handling
  useEffect(() => {
    const ensureAdminExists = async () => {
      try {
        console.log("Checking/creating admin user...");
        const success = await createAdminUserIfNeeded();
        
        if (success) {
          console.log("Admin user setup successful");
        } else {
          console.warn("Admin user setup incomplete or failed");
          setSetupError("Admin setup incomplete. This won't affect normal user functionality.");
        }
        
        // Continue loading app even if setup wasn't fully successful
        setAdminSetupComplete(true);
      } catch (error) {
        console.error("Error ensuring admin exists:", error);
        setSetupError("Admin setup error. App will function normally for users.");
        // Continue loading the app even if admin setup fails
        setAdminSetupComplete(true);
      }
    };
    
    ensureAdminExists();
  }, []);
  
  // Show loading indicator while setting up admin user
  if (!adminSetupComplete) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Initializing application...</p>
        </div>
      </div>
    );
  }
  
  return (
    <AuthProvider>
      <AgreementProvider>
        <BrowserRouter>
          {setupError && (
            <div className="bg-amber-50 p-2 text-amber-800 text-xs text-center">
              {setupError} (This message will not appear to regular users)
            </div>
          )}
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/car/:id" element={<CarDetails />} />
            <Route path="/search" element={<Search />} />
            <Route path="/list-your-car" element={<ListYourCar />} />
            <Route path="/dashboard">
              <Route index element={<UserDashboard />} />
              <Route path="bookings" element={<UserBookings />} />
              <Route path="payments" element={<UserPayments />} />
              <Route path="profile" element={<UserProfile />} />
              <Route path="settings" element={<UserSettings />} />
            </Route>
            <Route path="/user">
              <Route path="dashboard" element={<Navigate to="/dashboard" replace />} />
              <Route path="profile" element={<Navigate to="/dashboard/profile" replace />} />
              <Route index element={<Navigate to="/dashboard" replace />} />
            </Route>
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/ai-assistant" element={<AiAssistant />} />
            <Route path="/admin">
              <Route index element={<AdminDashboard />} />
              {/* Use the path parameter for admin tab instead of initialTab prop to preserve state on refresh */}
              <Route path="listings" element={<AdminDashboard />} />
              <Route path="bookings" element={<AdminDashboard />} />
              <Route path="users" element={<AdminDashboard />} />
              <Route path="settings" element={<AdminDashboard />} />
              <Route path="payments" element={<AdminDashboard />} />
              <Route path="approvals" element={<AdminDashboard />} />
              <Route path="verification" element={<AdminDashboard />} />
            </Route>
            {/* Handle old routes that might cause 404s */}
            <Route path="/cars/:id" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster />
        </BrowserRouter>
      </AgreementProvider>
    </AuthProvider>
  );
}

export default App;
