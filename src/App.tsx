
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./providers/AuthProvider";
import { AgreementProvider } from "./providers/AgreementProvider";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import CarDetails from "./pages/CarDetails";
import ListYourCar from "./pages/ListYourCar";
import AdminDashboard from "./pages/AdminDashboard";
import UserDashboard from "./pages/UserDashboard";
import Auth from "./pages/Auth";
import UserProfile from "./pages/UserProfile";
import AiAssistant from "./pages/AiAssistant";
import Preview from "./pages/Preview";
import HowItWorks from "./pages/HowItWorks";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>
        <TooltipProvider>
          <AgreementProvider>
            <Toaster />
            <Sonner />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/cars/:id" element={<CarDetails />} />
              <Route path="/list-your-car" element={<ListYourCar />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/cars" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminDashboard />} />
              <Route path="/admin/bookings" element={<AdminDashboard />} />
              <Route path="/admin/payments" element={<AdminDashboard />} />
              <Route path="/admin/settings" element={<AdminDashboard />} />
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/ai-assistant" element={<AiAssistant />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/preview" element={<Preview />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AgreementProvider>
        </TooltipProvider>
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
