
import { Info } from "lucide-react";
import { CarListingFormValues } from "./CarDetailsStep";

interface ReviewStepProps {
  formValues: CarListingFormValues;
  imageURLs: string[];
  calculateMonthlyPrice: () => number;
}

export const ReviewStep = ({ formValues, imageURLs, calculateMonthlyPrice }: ReviewStepProps) => {
  return (
    <div className="space-y-6">
      <div className="bg-muted/30 p-4 rounded-lg">
        <div className="flex items-start gap-3 mb-4">
          <Info className="h-5 w-5 text-primary mt-0.5" />
          <div>
            <h4 className="font-medium">Almost Done!</h4>
            <p className="text-sm text-muted-foreground">
              Review your listing details below before submitting. Once submitted, 
              your car will be reviewed by our team before appearing on the platform.
            </p>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h3 className="text-lg font-medium mb-4">Car Details</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Make:</span>
              <span className="font-medium capitalize">{formValues.make}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Model:</span>
              <span className="font-medium">{formValues.model}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Year:</span>
              <span className="font-medium">{formValues.year}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Location:</span>
              <span className="font-medium capitalize">{formValues.location}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Price:</span>
              <span className="font-medium">RWF {formValues.price} per day</span>
            </div>
            
            {/* Monthly Discount Review */}
            {formValues.monthlyDiscountEnabled && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Monthly Discount:</span>
                <span className="font-medium">
                  {formValues.monthlyDiscountPercentage}% off (RWF {calculateMonthlyPrice()} for 30 days)
                </span>
              </div>
            )}
            
            <div className="flex justify-between">
              <span className="text-muted-foreground">Seats:</span>
              <span className="font-medium">{formValues.seats}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Fuel Type:</span>
              <span className="font-medium capitalize">{formValues.fuel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Transmission:</span>
              <span className="font-medium capitalize">{formValues.transmission}</span>
            </div>
          </div>
          
          <div className="mt-4">
            <h4 className="text-sm font-medium mb-2">Description</h4>
            <p className="text-sm text-muted-foreground">
              {formValues.description}
            </p>
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-4">Photos</h3>
          <div className="grid grid-cols-2 gap-2">
            {imageURLs.map((url, index) => (
              <img
                key={index}
                src={url}
                alt={`Car Image ${index + 1}`}
                className="w-full h-24 object-cover rounded-md"
              />
            ))}
          </div>
          
          <div className="mt-6 bg-muted/30 p-4 rounded-lg">
            <h4 className="text-sm font-medium mb-2">Service Fee</h4>
            <p className="text-sm text-muted-foreground">
              A service fee of 10% will be applied to each booking. This fee covers our
              platform services, payment processing, and customer support.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
