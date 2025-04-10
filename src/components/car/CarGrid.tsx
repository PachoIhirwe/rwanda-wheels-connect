
import { useState } from "react";
import CarCard from "./CarCard";
import { Button } from "@/components/ui/button";

interface Car {
  id: number;
  title: string;
  location: string;
  price: number;
  image?: string;
  rating?: number;
  year?: number;
  seats?: number;
  featured?: boolean;
}

interface CarGridProps {
  cars: Car[];
  title?: string;
  showMoreButton?: boolean;
  className?: string;
}

const CarGrid = ({ 
  cars, 
  title, 
  showMoreButton = false,
  className = "" 
}: CarGridProps) => {
  const [visibleCars, setVisibleCars] = useState(8);
  
  const loadMore = () => {
    setVisibleCars(prevState => prevState + 8);
  };
  
  const displayedCars = cars.slice(0, visibleCars);
  
  return (
    <div className={className}>
      {title && <h2 className="text-2xl font-semibold mb-6">{title}</h2>}
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {displayedCars.map(car => (
          <CarCard
            key={car.id}
            id={car.id}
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
      
      {showMoreButton && visibleCars < cars.length && (
        <div className="flex justify-center mt-8">
          <Button onClick={loadMore}>Show More Cars</Button>
        </div>
      )}
    </div>
  );
};

export default CarGrid;
