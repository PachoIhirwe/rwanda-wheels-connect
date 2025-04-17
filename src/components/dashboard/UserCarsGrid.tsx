
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import UserCarCard from "./UserCarCard";
import LoadingCard from "./LoadingCard";
import WelcomeCard from "./WelcomeCard";
import { UserCar } from "@/hooks/useUserDashboard";
import { useState, useEffect } from "react";

interface UserCarsGridProps {
  cars: UserCar[];
  isLoading: boolean;
  onRefresh?: () => void;
}

const UserCarsGrid = ({ cars, isLoading, onRefresh }: UserCarsGridProps) => {
  // Add local loading state to prevent rapid transitions
  const [showLoading, setShowLoading] = useState(isLoading);
  
  // Add delay before showing loading state to prevent flickering
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    
    if (isLoading) {
      timer = setTimeout(() => {
        setShowLoading(true);
      }, 500); // Increased delay to 500ms to reduce flickering
    } else {
      setShowLoading(false);
    }
    
    return () => clearTimeout(timer);
  }, [isLoading]);
  
  // Determine if we should show the welcome card
  const showWelcome = cars.length === 0 && !showLoading;
  
  if (showWelcome) {
    return <WelcomeCard />;
  }
  
  if (showLoading) {
    return <LoadingCard message="Loading your cars..." className="animate-pulse" />;
  }

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Your Cars</h2>
        <Button asChild>
          <Link to="/list-your-car" className="flex items-center gap-1">
            <Plus className="h-4 w-4" />
            Add New Car
          </Link>
        </Button>
      </div>
      
      <div className="grid gap-6 sm:grid-cols-2 mb-10">
        {cars.map(car => (
          <UserCarCard 
            key={car.id} 
            car={car} 
            onRefresh={onRefresh}
          />
        ))}
      </div>
    </>
  );
};

export default UserCarsGrid;
