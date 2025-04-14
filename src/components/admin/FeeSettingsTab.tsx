
import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { AlertCircle, DollarSign, Percent, Settings, CreditCard, Wallet } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const FeeSettingsTab = () => {
  const [serviceFee, setServiceFee] = useState(10);
  const [commissionFee, setCommissionFee] = useState(15);
  const [allowInPersonPayments, setAllowInPersonPayments] = useState(true);
  const [inPersonPaymentFee, setInPersonPaymentFee] = useState(5);
  
  const handleServiceFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 0) {
      setServiceFee(value);
    }
  };

  const handleCommissionFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 0 && value <= 100) {
      setCommissionFee(value);
    }
  };

  const handleInPersonPaymentFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 0) {
      setInPersonPaymentFee(value);
    }
  };
  
  const handleSaveSettings = () => {
    toast({
      title: "Settings saved",
      description: "Fee settings have been updated successfully.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fee Settings</CardTitle>
        <CardDescription>
          Configure platform fees charged to users and car owners
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Service Fee Section */}
        <div className="flex items-center space-x-4 p-4 border rounded-lg">
          <div className="bg-primary/10 rounded-full p-3">
            <DollarSign className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium">Service Fee (Fixed Amount)</p>
            <p className="text-sm text-muted-foreground">
              Fixed amount charged to customers per booking
            </p>
            <div className="flex items-center mt-2">
              <span className="text-sm mr-2">RWF</span>
              <Input 
                type="number" 
                value={serviceFee} 
                onChange={handleServiceFeeChange} 
                className="w-36 mr-2"
              />
            </div>
          </div>
        </div>
        
        {/* Commission Fee Section */}
        <div className="flex items-center space-x-4 p-4 border rounded-lg">
          <div className="bg-primary/10 rounded-full p-3">
            <Percent className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium">Owner Commission Fee (Percentage)</p>
            <p className="text-sm text-muted-foreground">
              Percentage fee charged to car owners on each rental
            </p>
            <div className="flex items-center mt-2">
              <Input 
                type="number" 
                value={commissionFee} 
                onChange={handleCommissionFeeChange} 
                className="w-20 mr-2"
              />
              <span className="text-sm text-muted-foreground">%</span>
            </div>
          </div>
        </div>

        {/* In-Person Payment Section */}
        <div className="flex items-center space-x-4 p-4 border rounded-lg">
          <div className="bg-primary/10 rounded-full p-3">
            <Wallet className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">In-Person Payments</p>
              <Switch 
                checked={allowInPersonPayments} 
                onCheckedChange={setAllowInPersonPayments} 
                id="in-person-payments"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Allow customers to pay in-person at pickup
            </p>
            
            {allowInPersonPayments && (
              <div className="mt-4 space-y-2">
                <Label htmlFor="in-person-fee">In-Person Payment Fee (RWF)</Label>
                <div className="flex items-center">
                  <span className="text-sm mr-2">RWF</span>
                  <Input 
                    id="in-person-fee"
                    type="number" 
                    value={inPersonPaymentFee} 
                    onChange={handleInPersonPaymentFeeChange} 
                    className="w-36 mr-2"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Additional fee charged for processing in-person payments
                </p>
              </div>
            )}
          </div>
        </div>
        
        <Button onClick={handleSaveSettings} className="w-full sm:w-auto">
          Save Fee Settings
        </Button>
        
        <div className="bg-muted/30 p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h4 className="font-medium">Fee Information</h4>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Service Fee:</strong> A fixed amount in RWF charged to customers on each booking.
                This fee covers platform usage and customer support.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                <strong>Commission Fee:</strong> A percentage of the total rental amount that's charged to car owners.
                This fee helps maintain the platform, marketing, and insurance services.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                <strong>In-Person Payment Fee:</strong> Additional processing fee for cash payments made in person.
                Covers the extra administrative work required for manual payment processing.
              </p>
            </div>
          </div>
        </div>
        
        {/* Other Settings Section */}
        <div>
          <h3 className="text-lg font-medium mb-4">Other Settings</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Payment Methods</p>
                  <p className="text-sm text-muted-foreground">
                    Configure accepted payment methods
                  </p>
                </div>
              </div>
              <Button variant="outline">Configure</Button>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Insurance Settings</p>
                  <p className="text-sm text-muted-foreground">
                    Configure insurance options and coverage
                  </p>
                </div>
              </div>
              <Button variant="outline">Configure</Button>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-sm text-muted-foreground">
                    Configure email templates and notification settings
                  </p>
                </div>
              </div>
              <Button variant="outline">Configure</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Additional icons
const Shield = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const Mail = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

export default FeeSettingsTab;
