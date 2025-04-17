
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingCardProps {
  message?: string;
  className?: string;
}

const LoadingCard = ({ 
  message = "Loading your cars...",
  className 
}: LoadingCardProps) => {
  return (
    <Card className={cn("mb-10", className)}>
      <CardContent className="flex flex-col items-center justify-center py-10">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default LoadingCard;
