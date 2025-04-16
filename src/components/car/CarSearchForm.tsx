
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar as CalendarIcon, Search } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";
import { toast } from "@/hooks/use-toast";

interface CarSearchFormProps {
  className?: string;
  variant?: "default" | "hero";
}

const CarSearchForm = ({ className, variant = "default" }: CarSearchFormProps) => {
  const navigate = useNavigate();
  const [location, setLocation] = useState("");
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: new Date(new Date().setDate(new Date().getDate() + 3)),
  });
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!location) {
      toast({
        title: "Please select a location",
        description: "Location is required to search for cars",
        variant: "destructive"
      });
      return;
    }
    
    const searchParams = new URLSearchParams();
    if (location) searchParams.set('location', location);
    if (date?.from) searchParams.set('from', format(date.from, 'yyyy-MM-dd'));
    if (date?.to) searchParams.set('to', format(date.to, 'yyyy-MM-dd'));
    
    navigate(`/`);
    
    // Show a temporary toast since the search page isn't fully implemented yet
    toast({
      title: "Search results",
      description: `Showing cars in ${location} from ${format(date?.from || new Date(), 'MMM dd')} to ${format(date?.to || new Date(), 'MMM dd')}`,
    });
  };
  
  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "bg-background rounded-lg p-4 md:p-6",
        variant === "hero" ? "shadow-lg border" : "",
        className
      )}
    >
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Location</label>
          <Select value={location} onValueChange={setLocation}>
            <SelectTrigger className="text-foreground">
              <SelectValue placeholder="Select location" className="text-foreground" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="kigali" className="text-foreground">Kigali</SelectItem>
              <SelectItem value="butare" className="text-foreground">Butare</SelectItem>
              <SelectItem value="gisenyi" className="text-foreground">Gisenyi</SelectItem>
              <SelectItem value="musanze" className="text-foreground">Musanze</SelectItem>
              <SelectItem value="nyagatare" className="text-foreground">Nyagatare</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Trip Dates</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !date ? "text-muted-foreground" : "text-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date?.from ? (
                  date.to ? (
                    <>
                      {format(date.from, "MMM dd")} - {format(date.to, "MMM dd")}
                    </>
                  ) : (
                    format(date.from, "MMM dd")
                  )
                ) : (
                  <span>Select date range</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={setDate}
                numberOfMonths={2}
                disabled={(date) => date < new Date()}
                className="pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>
        
        <div className="flex-1 md:flex-none md:self-end">
          <Button type="submit" className="w-full md:w-auto">
            <Search className="mr-2 h-4 w-4" />
            Search Cars
          </Button>
        </div>
      </div>
    </form>
  );
};

export default CarSearchForm;
