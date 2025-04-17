
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
import { carListingFormSchema, CarListingFormValues } from "@/components/car-listing/CarDetailsStep";
import { saveCarListing } from "@/services/carListingService";

export const useCarListingForm = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [images, setImages] = useState<File[]>([]);
  const [imageURLs, setImageURLs] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
  
  // Watch the price and discount values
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
  
  const onSubmit = async (values: CarListingFormValues) => {
    try {
      setIsSubmitting(true);
      
      const carId = await saveCarListing(values, images);
      
      toast({
        title: "Car listing submitted",
        description: "Your car has been successfully listed. It will be reviewed shortly.",
        variant: "default",
      });
      
      // Redirect to dashboard
      navigate("/dashboard");
    } catch (error: any) {
      console.error('Error submitting car listing:', error);
      toast({
        title: "Submission failed",
        description: error.message || "There was an error submitting your car listing. Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };
  
  return {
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
  };
};
