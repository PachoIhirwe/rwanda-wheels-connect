
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import Index from "@/pages/Index";
import NotFound from "@/pages/NotFound";
import Auth from "@/pages/Auth";
import AdminLogin from "@/pages/AdminLogin";
import CarDetails from "@/pages/CarDetails";
import Search from "@/pages/Search";
import ListYourCar from "@/pages/ListYourCar";
import UserDashboard from "@/pages/UserDashboard";
import UserProfile from "@/pages/UserProfile";
import AdminDashboard from "@/pages/AdminDashboard";
import HowItWorks from "@/pages/HowItWorks";
import AiAssistant from "@/pages/AiAssistant";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/providers/AuthProvider";
import { AgreementProvider } from "@/providers/AgreementProvider";
import { supabase } from "@/integrations/supabase/client";

function App() {
  // Ensure admin user exists on app start - but using API directly to avoid auth state changes
  useEffect(() => {
    const ensureAdminExists = async () => {
      try {
        // Use the admin API to create the user if it doesn't exist
        const { data, error } = await supabase.auth.admin.createUser({
          email: 'info@rwandawheels.com',
          password: '12345678',
          user_metadata: {
            is_admin: true
          },
          email_confirm: true
        });
        
        if (error) {
          // If admin API fails (in development), try regular signup
          if (error.message.includes('not authorized')) {
            const { error: signupError } = await supabase.auth.signUp({
              email: 'info@rwandawheels.com',
              password: '12345678',
              options: {
                data: {
                  is_admin: true
                }
              }
            });
            
            if (signupError && !signupError.message.includes('already')) {
              console.error("Error creating admin user:", signupError);
            } else {
              console.log("Admin user exists or was created successfully via signup");
            }
          } else {
            console.error("Error creating admin user:", error);
          }
        } else {
          console.log("Admin user created successfully via admin API");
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
            <Route path="/user">
              <Route path="dashboard" element={<UserDashboard />} />
              <Route path="profile" element={<UserProfile />} />
              <Route index element={<Navigate to="/user/dashboard" replace />} />
            </Route>
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/ai-assistant" element={<AiAssistant />} />
            <Route path="/admin">
              <Route index element={<AdminDashboard />} />
              <Route path=":tab" element={<AdminDashboard />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster />
        </BrowserRouter>
      </AgreementProvider>
    </AuthProvider>
  );
}

export default App;
