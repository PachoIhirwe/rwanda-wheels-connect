
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle 
} from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { ChevronRight, Loader2 } from "lucide-react";
import { CarListingFormValues } from "./CarDetailsStep";
import { FormSteps } from "./FormSteps";
import { CarDetailsStep } from "./CarDetailsStep";
import { PhotoUploadStep } from "./PhotoUploadStep";
import { ReviewStep } from "./ReviewStep";
import { useToast } from "@/components/ui/use-toast";

interface CarListingFormProps {
  form: any;
  images: File[];
  imageURLs: string[];
  isSubmitting: boolean;
  monthlyDiscountEnabled: boolean;
  watchPrice: string;
  watchDiscountPercentage: string;
  setImages: React.Dispatch<React.SetStateAction<File[]>>;
  setImageURLs: React.Dispatch<React.SetStateAction<string[]>>;
  handleMonthlyDiscountToggle: (checked: boolean) => void;
  calculateMonthlyPrice: () => number;
  onSubmit: (values: CarListingFormValues) => Promise<void>;
}

export const CarListingForm = ({
  form,
  images,
  imageURLs,
  isSubmitting,
  monthlyDiscountEnabled,
  watchPrice,
  watchDiscountPercentage,
  setImages,
  setImageURLs,
  handleMonthlyDiscountToggle,
  calculateMonthlyPrice,
  onSubmit,
}: CarListingFormProps) => {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;
  
  const nextStep = async () => {
    if (currentStep === 1) {
      // Validate the form fields for step 1
      const result = await form.trigger([
        "make", "model", "year", "price", "location", 
        "seats", "fuel", "transmission", "description"
      ]);
      
      if (!result) {
        return; // Form has errors, don't proceed
      }
    }
    
    if (currentStep === 2) {
      // Check if images have been uploaded before proceeding
      if (images.length === 0) {
        toast({
          title: "Images required",
          description: "Please upload at least one image of your car",
          variant: "destructive",
        });
        return;
      }
    }
    
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = () => {
    form.handleSubmit(onSubmit)();
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">List Your Car</h1>
        <p className="text-muted-foreground">
          Rent out your car when you're not using it and earn extra income
        </p>
      </div>
      
      {/* Progress Steps */}
      <FormSteps currentStep={currentStep} totalSteps={totalSteps} />
      
      <Card>
        <CardHeader>
          <CardTitle>
            {currentStep === 1 && "Tell us about your car"}
            {currentStep === 2 && "Upload photos of your car"}
            {currentStep === 3 && "Review and submit"}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && "Provide the details about your car"}
            {currentStep === 2 && "Upload clear photos to attract renters"}
            {currentStep === 3 && "Review your listing before submission"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Step 1: Car Details */}
              {currentStep === 1 && (
                <CarDetailsStep 
                  control={form.control}
                  watchPrice={watchPrice}
                  watchDiscountPercentage={watchDiscountPercentage}
                  monthlyDiscountEnabled={monthlyDiscountEnabled}
                  handleMonthlyDiscountToggle={handleMonthlyDiscountToggle}
                  calculateMonthlyPrice={calculateMonthlyPrice}
                />
              )}
              
              {/* Step 2: Image Upload */}
              {currentStep === 2 && (
                <PhotoUploadStep 
                  images={images}
                  imageURLs={imageURLs}
                  setImages={setImages}
                  setImageURLs={setImageURLs}
                />
              )}
              
              {/* Step 3: Review */}
              {currentStep === 3 && (
                <ReviewStep 
                  formValues={form.getValues()}
                  imageURLs={imageURLs}
                  calculateMonthlyPrice={calculateMonthlyPrice}
                />
              )}
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1 || isSubmitting}
          >
            Back
          </Button>
          
          {currentStep < totalSteps ? (
            <Button
              type="button"
              onClick={nextStep}
              className="flex items-center gap-1"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Listing"
              )}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
};
