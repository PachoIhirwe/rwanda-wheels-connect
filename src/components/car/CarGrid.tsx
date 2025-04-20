
import { useState } from "react";
import CarCard from "./CarCard";
import { Button } from "@/components/ui/button";
import { Car, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Car {
  id: string;
  title?: string;
  location: string;
  price?: number;
  price_per_day?: number;
  image_url?: string;
  rating?: number;
  year?: number;
  seats?: number;
  featured?: boolean;
  make?: string;
  model?: string;
}

interface CarGridProps {
  cars: Car[];
  title?: string;
  showMoreButton?: boolean;
  className?: string;
  isLoading?: boolean;
  error?: string | null;
}

const CarGrid = ({ 
  cars, 
  title, 
  showMoreButton = false,
  className = "",
  isLoading = false,
  error = null
}: CarGridProps) => {
  const [visibleCars, setVisibleCars] = useState(8);
  
  const loadMore = () => {
    setVisibleCars(prevState => prevState + 8);
  };
  
  // Transform the cars to match the expected format for CarCard
  const processedCars = cars.map(car => ({
    id: car.id,
    title: car.title || `${car.make || ''} ${car.model || ''}`.trim(),
    location: car.location,
    price: car.price || car.price_per_day || 0,
    image: car.image_url,
    rating: car.rating,
    year: car.year,
    seats: car.seats,
    featured: car.featured
  }));
  
  const displayedCars = processedCars.slice(0, visibleCars);
  
  // Show error state if there's an error
  if (error) {
    return (
      <div className={className}>
        {title && <h2 className="text-2xl font-semibold mb-6">{title}</h2>}
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }
  
  // Show loading or empty state
  if (isLoading || cars.length === 0) {
    return (
      <div className={className}>
        {title && <h2 className="text-2xl font-semibold mb-6">{title}</h2>}
        <div className="text-center py-16 bg-muted/30 rounded-lg">
          <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-xl font-semibold mb-2">
            {isLoading ? "Loading cars..." : "No cars available"}
          </p>
          <p className="text-muted-foreground">
            {isLoading ? 
              "Please wait while we fetch available cars" : 
              "No cars match your criteria at the moment"}
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className={className}>
      {title && <h2 className="text-2xl font-semibold mb-6">{title}</h2>}
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {displayedCars.map(car => (
          <CarCard
            key={car.id}
            id={parseInt(car.id) || 0} // Convert string ID to number, defaulting to 0 if conversion fails
            title={car.title}
            location={car.location}
            price={car.price}
            image={car.image}
            rating={car.rating}
            year={car.year}
            seats={car.seats}
            featured={car.featured}
          />
        ))}
      </div>
      
      {showMoreButton && visibleCars < processedCars.length && (
        <div className="flex justify-center mt-8">
          <Button onClick={loadMore}>Show More Cars</Button>
        </div>
      )}
    </div>
  );
};

export default CarGrid;
