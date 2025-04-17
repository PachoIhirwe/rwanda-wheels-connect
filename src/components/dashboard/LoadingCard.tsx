
import { Card, CardContent } from "@/components/ui/card";

const LoadingCard = () => {
  return (
    <Card className="mb-10">
      <CardContent className="flex flex-col items-center justify-center py-10">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary"></div>
          <p className="text-sm text-muted-foreground">Loading your cars...</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default LoadingCard;
