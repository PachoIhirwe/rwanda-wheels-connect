
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface LoadingCardProps {
  message?: string;
  className?: string;
}

const LoadingCard = ({ 
  message = "Loading your cars...",
  className 
}: LoadingCardProps) => {
  // Add a delay before showing the message to reduce perceived "flickering"
  const [showMessage, setShowMessage] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowMessage(true);
    }, 800); // Increased delay to 800ms
    
    return () => clearTimeout(timer);
  }, []);
  
  return (
    <Card className={cn("mb-10 min-h-[200px]", className)}>
      <CardContent className="flex flex-col items-center justify-center py-10">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          {showMessage && (
            <p className="text-sm text-muted-foreground">{message}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default LoadingCard;
