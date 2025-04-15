
import { useState } from "react";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { 
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle 
} from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { ChevronRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

// Import our new components
import { FormSteps } from "@/components/car-listing/FormSteps";
import { CarDetailsStep, carListingFormSchema, CarListingFormValues } from "@/components/car-listing/CarDetailsStep";
import { PhotoUploadStep } from "@/components/car-listing/PhotoUploadStep";
import { ReviewStep } from "@/components/car-listing/ReviewStep";

const ListYourCar = () => {
  const { toast } = useToast();
  const [images, setImages] = useState<File[]>([]);
  const [imageURLs, setImageURLs] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;
  const [monthlyDiscountEnabled, setMonthlyDiscountEnabled] = useState(false);
  
  const form = useForm<CarListingFormValues>({
    resolver: zodResolver(carListingFormSchema),
    defaultValues: {
      make: "",
      model: "",
      year: "",
      price: "",
      location: "",
      seats: "",
      fuel: "",
      transmission: "",
      description: "",
      monthlyDiscountEnabled: false,
      monthlyDiscountPercentage: "15",
    },
  });
  
  // Handle monthly discount toggle
  const handleMonthlyDiscountToggle = (checked: boolean) => {
    setMonthlyDiscountEnabled(checked);
    form.setValue("monthlyDiscountEnabled", checked);
  };
  
  // Watch the discount value to display the calculated monthly price
  const watchPrice = form.watch("price");
  const watchDiscountPercentage = form.watch("monthlyDiscountPercentage");
  
  // Calculate the discounted monthly price
  const calculateMonthlyPrice = () => {
    if (!watchPrice || !monthlyDiscountEnabled || !watchDiscountPercentage) {
      return watchPrice ? parseInt(watchPrice) * 30 : 0;
    }
    
    const dailyPrice = parseInt(watchPrice);
    const discountPercent = parseInt(watchDiscountPercentage || "0");
    const monthlyPrice = dailyPrice * 30;
    const discount = (monthlyPrice * discountPercent) / 100;
    
    return Math.round(monthlyPrice - discount);
  };
  
  const nextStep = () => {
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
    }
  };
  
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };
  
  const onSubmit = (values: CarListingFormValues) => {
    // In a real app, we would submit the form data and images to the server here
    console.log("Form values:", values);
    console.log("Images:", images);
    
    toast({
      title: "Car listing submitted",
      description: "Your car has been successfully listed. It will be reviewed shortly.",
      variant: "default",
    });
    
    // In a real app, redirect to the user's dashboard
  };
  
  return (
    <Layout>
      <div className="container py-12">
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
                disabled={currentStep === 1}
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
                  onClick={form.handleSubmit(onSubmit)}
                >
                  Submit Listing
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default ListYourCar;
