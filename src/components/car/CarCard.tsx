
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Star, Users } from "lucide-react";
import placeholder from "/placeholder.svg";
import { cn } from "@/lib/utils";

interface CarCardProps {
  id: number;
  title: string;
  location: string;
  price: number;
  image?: string;
  rating?: number;
  year?: number;
  seats?: number;
  featured?: boolean;
  className?: string;
}

const CarCard = ({
  id,
  title,
  location,
  price,
  image,
  rating = 0,
  year,
  seats = 5,
  featured = false,
  className,
}: CarCardProps) => {
  return (
    <Card className={cn("car-card", className)}>
      {featured && (
        <Badge variant="default" className="absolute top-2 right-2 z-10">
          Featured
        </Badge>
      )}
      
      <Link to={`/cars/${id}`}>
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <img
            src={image || placeholder}
            alt={title}
            className="car-image transition-transform duration-500 hover:scale-105"
          />
        </div>
        
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium text-lg truncate">{title}</h3>
            {rating > 0 && (
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-primary text-primary" />
                <span className="text-sm">{rating}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center text-muted-foreground mb-4">
            <MapPin className="h-4 w-4 mr-1" />
            <span className="text-sm truncate">{location}</span>
          </div>
          
          <div className="flex flex-wrap gap-3 mb-4">
            {year && (
              <div className="flex items-center text-sm">
                <Calendar className="h-4 w-4 mr-1" />
                <span>{year}</span>
              </div>
            )}
            <div className="flex items-center text-sm">
              <Users className="h-4 w-4 mr-1" />
              <span>{seats} seats</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-2">
            <div>
              <span className="text-xl font-bold">RWF {price.toLocaleString()}</span>
              <span className="text-xs text-muted-foreground">/day</span>
            </div>
            <Button size="sm">View Details</Button>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
};

export default CarCard;
