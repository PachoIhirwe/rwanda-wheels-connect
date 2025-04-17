
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import CarSearchForm from "@/components/car/CarSearchForm";
import CarGrid from "@/components/car/CarGrid";
import { Separator } from "@/components/ui/separator";
import { MapPin, Calendar, Filter, Mail, AlertCircle } from "lucide-react";
import { format, parse } from "date-fns";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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
  const [suggestedCars, setSuggestedCars] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [fetchAttempts, setFetchAttempts] = useState(0);
  
  const location = searchParams.get('location') || '';
  const fromDate = searchParams.get('from') 
    ? parse(searchParams.get('from') || '', 'yyyy-MM-dd', new Date()) 
    : null;
  const toDate = searchParams.get('to') 
    ? parse(searchParams.get('to') || '', 'yyyy-MM-dd', new Date()) 
    : null;
    
  // Fetch suggested cars from other locations
  const fetchSuggestedCars = useCallback(async () => {
    setIsSuggestionsLoading(true);
    try {
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .eq('available', true) // Only show approved cars
        .neq('location', location) // From other locations
        .limit(4); // Just a few suggestions
      
      if (error) {
        console.error('Error fetching suggested cars:', error);
        setSuggestedCars([]);
      } else {
        console.log('Fetched suggested cars from other locations:', data?.length || 0, 'cars');
        setSuggestedCars(data || []);
      }
    } catch (error) {
      console.error('Error in fetchSuggestedCars:', error);
      setSuggestedCars([]);
    } finally {
      setIsSuggestionsLoading(false);
    }
  }, [location]);
  
  // Fetch cars for the selected location with retry mechanism
  const fetchCars = useCallback(async () => {
    // If no location is selected, show no results
    if (!location) {
      setFilteredCars([]);
      setHasSearched(false);
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    setHasSearched(true);
    
    try {
      console.log(`Searching for cars in location: ${location}`);
      
      // Always explicitly check for true (not null or false)
      let query = supabase
        .from('cars')
        .select('*')
        .eq('available', true) // Only show APPROVED cars (available = true)
        .eq('location', location);
      
      const { data, error } = await query;
      
      if (error) {
        console.error('Error fetching cars:', error);
        
        // If this is a transient error, retry up to 2 times
        if (fetchAttempts < 2) {
          setFetchAttempts(prev => prev + 1);
          setTimeout(() => fetchCars(), 1000); // Retry after 1 second
          return;
        }
        
        setFilteredCars([]);
      } else {
        console.log(`Found ${data?.length || 0} cars for location ${location}`);
        setFilteredCars(data || []);
        
        // If no cars found in the selected location, fetch suggestions from other locations
        if (!data || data.length === 0) {
          fetchSuggestedCars();
        }
      }
    } catch (error) {
      console.error('Error in fetchCars:', error);
      setFilteredCars([]);
    } finally {
      setIsLoading(false);
    }
  }, [location, fromDate, toDate, fetchSuggestedCars, fetchAttempts]);
  
  // Reset fetch attempts when search params change
  useEffect(() => {
    setFetchAttempts(0);
  }, [location, fromDate, toDate]);
  
  // Fetch cars when search params change
  useEffect(() => {
    fetchCars();
  }, [fetchCars]);

  return (
    <Layout>
      <div className="container py-8">
        <h1 className="text-2xl font-bold mb-6">Search Results</h1>
        
        <div className="bg-background rounded-lg shadow-sm border p-4 mb-8">
          <CarSearchForm />
        </div>
        
        {location && (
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
        )}
        
        {hasSearched && (
          <div className="flex justify-between items-center mb-6">
            <p className="font-medium">
              {isLoading ? 'Loading...' : `${filteredCars.length} ${filteredCars.length === 1 ? 'car' : 'cars'} available`}
            </p>
            
            <Button variant="outline" size="sm" className="flex items-center gap-1">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </div>
        )}
        
        {hasSearched && <Separator className="mb-8" />}
        
        {!hasSearched ? (
          <Alert className="mb-8">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Please select a location</AlertTitle>
            <AlertDescription>
              Choose a location to search for available cars
            </AlertDescription>
          </Alert>
        ) : isLoading ? (
          <div className="text-center py-16">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading cars...</p>
          </div>
        ) : filteredCars.length > 0 ? (
          <CarGrid cars={filteredCars} />
        ) : (
          <div className="space-y-8">
            <div className="text-center py-10 bg-muted/20 rounded-lg border border-muted">
              <p className="text-xl font-semibold mb-2">No cars available in {getLocationName(location)}</p>
              <p className="text-muted-foreground mb-6">
                We couldn't find any approved cars available for rent in this location at this time.
              </p>
              
              <Button variant="outline" className="flex items-center gap-2 mx-auto" asChild>
                <a href="mailto:info@rwandawheels.com">
                  <Mail className="h-4 w-4" />
                  Contact us at info@rwandawheels.com
                </a>
              </Button>
            </div>
            
            {isSuggestionsLoading ? (
              <div className="text-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
                <p className="text-muted-foreground">Finding available cars in other locations...</p>
              </div>
            ) : suggestedCars.length > 0 ? (
              <div className="mt-12">
                <h2 className="text-xl font-semibold mb-6">Cars available in other locations</h2>
                <CarGrid cars={suggestedCars} />
              </div>
            ) : (
              <Alert className="mt-8">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>No cars available</AlertTitle>
                <AlertDescription>
                  We couldn't find any cars available for rent at this time. Please check back later or contact us for assistance.
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Search;
