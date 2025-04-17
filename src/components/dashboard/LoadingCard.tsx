
import { Card, CardContent } from "@/components/ui/card";

const LoadingCard = () => {
  return (
    <Card className="mb-10">
      <CardContent className="flex flex-col items-center justify-center py-10">
        <p>Loading your cars...</p>
      </CardContent>
    </Card>
  );
};

export default LoadingCard;
