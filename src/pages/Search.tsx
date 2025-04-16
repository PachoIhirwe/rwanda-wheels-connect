
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import CarSearchForm from "@/components/car/CarSearchForm";
import CarGrid from "@/components/car/CarGrid";
import { Separator } from "@/components/ui/separator";
import { MapPin, Calendar, Filter } from "lucide-react";
import { format, parse } from "date-fns";
import { Button } from "@/components/ui/button";

// This would come from a database in a real app
const allCars = [
  {
    id: 1,
    title: "Toyota RAV4 2022",
    location: "kigali",
    price: 45000,
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1470&auto=format&fit=crop",
    rating: 4.8,
    year: 2022,
    seats: 5,
    featured: true,
  },
  {
    id: 2,
    title: "Honda CR-V",
    location: "butare",
    price: 40000,
    image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?q=80&w=1528&auto=format&fit=crop",
    rating: 4.7,
    year: 2021,
    seats: 5,
    featured: true,
  },
  {
    id: 3,
    title: "Mercedes GLC",
    location: "kigali",
    price: 78000,
    image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1470&auto=format&fit=crop",
    rating: 4.9,
    year: 2023,
    seats: 5,
    featured: true,
  },
  {
    id: 4,
    title: "Jeep Wrangler",
    location: "musanze",
    price: 65000,
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1470&auto=format&fit=crop",
    rating: 4.6,
    year: 2021,
    seats: 4,
    featured: true,
  },
  {
    id: 5,
    title: "Hyundai Tucson",
    location: "kigali",
    price: 38000,
    image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?q=80&w=1528&auto=format&fit=crop",
    rating: 4.5,
    year: 2021,
    seats: 5,
  },
  {
    id: 6,
    title: "Toyota Fortuner",
    location: "gisenyi",
    price: 52000,
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=1470&auto=format&fit=crop",
    rating: 4.7,
    year: 2022,
    seats: 7,
  },
  {
    id: 7,
    title: "Suzuki Jimny",
    location: "kigali",
    price: 35000,
    image: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?q=80&w=1470&auto=format&fit=crop",
    rating: 4.4,
    year: 2020,
    seats: 4,
  },
  {
    id: 8,
    title: "Kia Sportage",
    location: "butare",
    price: 42000,
    image: "https://images.unsplash.com/photo-1619767886558-efdc4e4c8418?q=80&w=1372&auto=format&fit=crop",
    rating: 4.6,
    year: 2022,
    seats: 5,
  },
];

const getLocationName = (code: string) => {
  const locations: Record<string, string> = {
    'kigali': 'Kigali',
    'butare': 'Butare',
    'gisenyi': 'Gisenyi',
    'musanze': 'Musanze',
    'nyagatare': 'Nyagatare'
  };
  return locations[code] || code;
};

const Search = () => {
  const [searchParams] = useSearchParams();
  const [filteredCars, setFilteredCars] = useState<typeof allCars>([]);
  
  const location = searchParams.get('location') || '';
  const fromDate = searchParams.get('from') 
    ? parse(searchParams.get('from') || '', 'yyyy-MM-dd', new Date()) 
    : null;
  const toDate = searchParams.get('to') 
    ? parse(searchParams.get('to') || '', 'yyyy-MM-dd', new Date()) 
    : null;
    
  useEffect(() => {
    // Filter cars based on search parameters
    let filtered = [...allCars];
    
    if (location) {
      filtered = filtered.filter(car => car.location.toLowerCase() === location.toLowerCase());
    }
    
    // Here you would apply date filtering logic
    // In a real app, this would be handled by the backend
    
    setFilteredCars(filtered);
  }, [location, fromDate, toDate]);

  return (
    <Layout>
      <div className="container py-8">
        <h1 className="text-2xl font-bold mb-6">Search Results</h1>
        
        <div className="bg-background rounded-lg shadow-sm border p-4 mb-8">
          <CarSearchForm />
        </div>
        
        <div className="flex items-center gap-2 mb-4 text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span className="font-medium text-foreground">{getLocationName(location)}</span>
          
          {fromDate && toDate && (
            <>
              <span>•</span>
              <Calendar className="h-4 w-4" />
              <span>
                {format(fromDate, 'MMM dd')} - {format(toDate, 'MMM dd')}
              </span>
            </>
          )}
        </div>
        
        <div className="flex justify-between items-center mb-6">
          <p className="font-medium">
            {filteredCars.length} {filteredCars.length === 1 ? 'car' : 'cars'} available
          </p>
          
          <Button variant="outline" size="sm" className="flex items-center gap-1">
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>
        
        <Separator className="mb-8" />
        
        {filteredCars.length > 0 ? (
          <CarGrid cars={filteredCars} />
        ) : (
          <div className="text-center py-16">
            <p className="text-xl font-semibold mb-2">No cars found</p>
            <p className="text-muted-foreground">
              Try adjusting your search criteria or check back later.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Search;
