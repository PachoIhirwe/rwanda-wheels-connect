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

function App() {
  const [adminSetupComplete, setAdminSetupComplete] = useState(false);

  // Ensure admin user exists on app start - but using API directly to avoid auth state changes
  useEffect(() => {
    const ensureAdminExists = async () => {
      try {
        console.log("Checking/creating admin user...");
        
        // First try the admin API
        try {
          console.log("Attempting to create/update admin using admin API...");
          const { data, error } = await supabase.auth.admin.createUser({
            email: 'info@rwandawheels.com',
            password: '12345678',
            email_confirm: true,
            user_metadata: {
              is_admin: true
            },
            app_metadata: {
              is_admin: true,
              role: 'admin'
            }
          });
          
          if (error) {
            console.log("Admin API error:", error.message);
          } else {
            console.log("Admin user created/updated successfully via admin API");
            
            // Try explicitly setting admin flag in metadata
            try {
              await supabase.auth.admin.updateUserById(
                data.user.id,
                { 
                  user_metadata: { ...data.user.user_metadata, is_admin: true },
                  app_metadata: { is_admin: true, role: 'admin' }
                }
              );
              console.log("Admin metadata updated successfully via admin API");
            } catch (updateError) {
              console.error("Error updating admin metadata via admin API:", updateError);
            }
            
            setAdminSetupComplete(true);
            return;
          }
        } catch (error) {
          console.error("Error with admin API:", error);
        }
        
        // If admin API fails (in development), try regular signup
        console.log("Trying regular signup flow...");
        
        // First check if the admin user exists
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: 'info@rwandawheels.com',
          password: '12345678'
        });
        
        if (!signInError && signInData?.user) {
          console.log("Admin user exists, updating metadata if needed...");
          
          // Update user metadata to ensure admin flag is set in both user_metadata and app_metadata
          const { error: updateError } = await supabase.auth.updateUser({
            data: { is_admin: true }
          });
          
          // Also try using admin API to update app_metadata
          try {
            await supabase.auth.admin.updateUserById(
              signInData.user.id,
              {
                user_metadata: { ...signInData.user.user_metadata, is_admin: true },
                app_metadata: { is_admin: true, role: 'admin' }
              }
            );
            console.log("Admin metadata updated successfully");
          } catch (error) {
            console.error("Failed to update app_metadata:", error);
          }
          
          if (updateError) {
            console.error("Error updating admin metadata:", updateError);
          } else {
            console.log("Admin metadata updated successfully");
          }
          
          // Sign out to avoid affecting the current session
          await supabase.auth.signOut();
          setAdminSetupComplete(true);
          return;
        }
        
        // If admin user doesn't exist, try to create it
        if (signInError && signInError.message.includes('Invalid login')) {
          console.log("Admin user doesn't exist, creating...");
          const { data: signupData, error: signupError } = await supabase.auth.signUp({
            email: 'info@rwandawheels.com',
            password: '12345678',
            options: {
              data: { is_admin: true }
            }
          });
          
          if (signupError) {
            console.error("Error creating admin user:", signupError);
          } else {
            console.log("Admin user created successfully");
            
            // Try to update app_metadata
            if (signupData?.user) {
              try {
                await supabase.auth.admin.updateUserById(
                  signupData.user.id,
                  {
                    app_metadata: { is_admin: true }
                  }
                );
                console.log("App metadata set successfully");
              } catch (error) {
                console.error("Failed to set app_metadata:", error);
              }
            }
            
            setAdminSetupComplete(true);
          }
        } else {
          console.error("Unexpected error checking admin user:", signInError);
        }
      } catch (error) {
        console.error("Error ensuring admin exists:", error);
      }
    };
    
    ensureAdminExists();
  }, []);
  
  return (
    <AuthProvider>
      <AgreementProvider>
        <BrowserRouter>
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
              <Route path=":tab" element={<AdminDashboard />} />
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
