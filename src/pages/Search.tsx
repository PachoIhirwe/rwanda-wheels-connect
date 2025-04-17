
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import CarSearchForm from "@/components/car/CarSearchForm";
import CarGrid from "@/components/car/CarGrid";
import { Separator } from "@/components/ui/separator";
import { MapPin, Calendar, Filter } from "lucide-react";
import { format, parse } from "date-fns";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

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
  const [filteredCars, setFilteredCars] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const location = searchParams.get('location') || '';
  const fromDate = searchParams.get('from') 
    ? parse(searchParams.get('from') || '', 'yyyy-MM-dd', new Date()) 
    : null;
  const toDate = searchParams.get('to') 
    ? parse(searchParams.get('to') || '', 'yyyy-MM-dd', new Date()) 
    : null;
    
  useEffect(() => {
    const fetchCars = async () => {
      setIsLoading(true);
      try {
        // If no location is selected, show no results
        if (!location) {
          setFilteredCars([]);
          return;
        }
        
        let query = supabase
          .from('cars')
          .select('*')
          .eq('available', true) // Only show approved cars
          .eq('location', location);
        
        const { data, error } = await query;
        
        if (error) {
          console.error('Error fetching cars:', error);
          setFilteredCars([]);
        } else {
          console.log('Fetched cars:', data);
          setFilteredCars(data || []);
        }
      } catch (error) {
        console.error('Error in fetchCars:', error);
        setFilteredCars([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchCars();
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
            {isLoading ? 'Loading...' : `${filteredCars.length} ${filteredCars.length === 1 ? 'car' : 'cars'} available`}
          </p>
          
          <Button variant="outline" size="sm" className="flex items-center gap-1">
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>
        
        <Separator className="mb-8" />
        
        {isLoading ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">Loading cars...</p>
          </div>
        ) : filteredCars.length > 0 ? (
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
