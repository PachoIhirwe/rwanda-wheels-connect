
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
  // Ensure admin user exists on app start
  useEffect(() => {
    const ensureAdminExists = async () => {
      try {
        // Check if admin exists
        const { data, error } = await supabase.auth.signInWithPassword({
          email: 'info@rwandawheels.com',
          password: '12345678',
        });
        
        // Admin doesn't exist, create it
        if (error && error.message.includes('Invalid login credentials')) {
          await supabase.auth.signUp({
            email: 'info@rwandawheels.com',
            password: '12345678',
            options: {
              data: {
                is_admin: true
              }
            }
          });
          console.log("Admin user created successfully");
        } else if (data) {
          // Admin exists, sign out
          await supabase.auth.signOut();
          console.log("Admin exists, signed out");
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
