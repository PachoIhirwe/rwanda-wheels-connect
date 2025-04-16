
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "@/pages/Index";
import NotFound from "@/pages/NotFound";
import Auth from "@/pages/Auth";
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

function App() {
  return (
    <AuthProvider>
      <AgreementProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/car/:id" element={<CarDetails />} />
            <Route path="/search" element={<Search />} />
            <Route path="/list-your-car" element={<ListYourCar />} />
            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/profile" element={<UserProfile />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/ai-assistant" element={<AiAssistant />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/:tab" element={<AdminDashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster />
        </BrowserRouter>
      </AgreementProvider>
    </AuthProvider>
  );
}

export default App;
