
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car } from "lucide-react";

const WelcomeCard = () => {
  return (
    <Card className="mb-10">
      <CardContent className="flex flex-col items-center justify-center py-10">
        <div className="rounded-full bg-primary/10 p-3 mb-4">
          <Car className="h-6 w-6 text-primary" />
        </div>
        <h3 className="text-xl font-medium mb-2">Welcome to Rwanda Wheels!</h3>
        <p className="text-muted-foreground text-center mb-6 max-w-md">
          Start earning by listing your car on our platform. It's easy to get started.
        </p>
        <div className="space-y-4 mb-6 w-full max-w-md">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-muted p-2">
              <span className="text-sm font-medium">1</span>
            </div>
            <div>
              <h4 className="font-medium">List your car</h4>
              <p className="text-sm text-muted-foreground">
                Add details about your car, upload photos, and set your rental price.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-muted p-2">
              <span className="text-sm font-medium">2</span>
            </div>
            <div>
              <h4 className="font-medium">Receive booking requests</h4>
              <p className="text-sm text-muted-foreground">
                Get notified when someone wants to rent your car.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-muted p-2">
              <span className="text-sm font-medium">3</span>
            </div>
            <div>
              <h4 className="font-medium">Earn money</h4>
              <p className="text-sm text-muted-foreground">
                Get paid for each successful rental.
              </p>
            </div>
          </div>
        </div>
        <Button asChild size="lg">
          <Link to="/list-your-car">List Your First Car</Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default WelcomeCard;
