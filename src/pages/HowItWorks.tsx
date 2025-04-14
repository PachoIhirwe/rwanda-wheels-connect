
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import { ArrowRight, MonitorPlay } from "lucide-react";

const HowItWorks = () => {
  return (
    <Layout>
      <div className="container py-12">
        <h1 className="text-4xl font-bold mb-8">How Rwanda Wheels Connect Works</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="space-y-6">
            <div className="bg-background rounded-lg border p-6 shadow-sm">
              <h2 className="text-2xl font-semibold mb-4">For Car Owners</h2>
              <ol className="space-y-4 list-decimal list-inside">
                <li>Create an account and verify your identity</li>
                <li>List your car with photos and details</li>
                <li>Set your availability and pricing</li>
                <li>Accept booking requests</li>
                <li>Meet renters for key handover</li>
                <li>Get paid securely through our platform</li>
              </ol>
            </div>

            <div className="bg-background rounded-lg border p-6 shadow-sm">
              <h2 className="text-2xl font-semibold mb-4">For Car Renters</h2>
              <ol className="space-y-4 list-decimal list-inside">
                <li>Create an account and verify your identity</li>
                <li>Search for available cars</li>
                <li>Request a booking for your selected dates</li>
                <li>Meet the owner to collect the car</li>
                <li>Enjoy your rental period</li>
                <li>Return the car to the owner</li>
              </ol>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-background rounded-lg border p-6 shadow-sm">
              <h2 className="text-2xl font-semibold mb-4">Our Safety Measures</h2>
              <ul className="space-y-4 list-disc list-inside">
                <li>ID verification for all users</li>
                <li>Secure payment processing</li>
                <li>In-person agreement signing</li>
                <li>Insurance options</li>
                <li>24/7 customer support</li>
                <li>Rating and review system</li>
              </ul>
            </div>

            <div className="bg-primary/5 border-primary/20 rounded-lg border p-6 shadow-sm">
              <h2 className="text-2xl font-semibold mb-4">Preview Our Platform</h2>
              <p className="mb-6">
                Want to see how everything works? Check out our interactive preview
                to explore both the main website and admin dashboard interfaces.
              </p>
              <Button asChild size="lg" className="w-full">
                <Link to="/preview" className="flex items-center justify-center gap-2">
                  <MonitorPlay className="h-5 w-5" />
                  Open Preview Mode
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <Button asChild size="lg">
            <Link to="/list-your-car">List Your Car Now</Link>
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default HowItWorks;
