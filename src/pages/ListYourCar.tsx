
import { useState } from "react";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle 
} from "@/components/ui/card";
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { 
  Car, Upload, Plus, X, Check, Info, ChevronRight, Percent 
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

// Form schema
const formSchema = z.object({
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Model is required"),
  year: z.string()
    .regex(/^\d{4}$/, "Year must be a 4-digit number")
    .refine((val) => {
      const year = parseInt(val, 10);
      const currentYear = new Date().getFullYear();
      return year >= 1980 && year <= currentYear;
    }, `Year must be between 1980 and ${new Date().getFullYear()}`),
  price: z.string()
    .regex(/^\d+$/, "Price must be a number")
    .refine((val) => parseInt(val, 10) > 0, "Price must be greater than 0"),
  location: z.string().min(1, "Location is required"),
  seats: z.string().min(1, "Number of seats is required"),
  fuel: z.string().min(1, "Fuel type is required"),
  transmission: z.string().min(1, "Transmission type is required"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  monthlyDiscountEnabled: z.boolean().optional(),
  monthlyDiscountPercentage: z.string()
    .regex(/^\d+$/, "Discount percentage must be a number")
    .refine((val) => {
      const discount = parseInt(val, 10);
      return discount >= 0 && discount <= 50;
    }, "Discount must be between 0-50%")
    .optional(),
});

const ListYourCar = () => {
  const { toast } = useToast();
  const [images, setImages] = useState<File[]>([]);
  const [imageURLs, setImageURLs] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;
  const [monthlyDiscountEnabled, setMonthlyDiscountEnabled] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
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
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const fileArray = Array.from(e.target.files);
      
      if (images.length + fileArray.length > 6) {
        toast({
          title: "Too many images",
          description: "You can upload a maximum of 6 images",
          variant: "destructive",
        });
        return;
      }
      
      // Create object URLs for preview
      const newImageURLs = fileArray.map(file => URL.createObjectURL(file));
      
      setImages([...images, ...fileArray]);
      setImageURLs([...imageURLs, ...newImageURLs]);
    }
  };
  
  const removeImage = (index: number) => {
    // Revoke the object URL to avoid memory leaks
    URL.revokeObjectURL(imageURLs[index]);
    
    const newImages = [...images];
    const newImageURLs = [...imageURLs];
    
    newImages.splice(index, 1);
    newImageURLs.splice(index, 1);
    
    setImages(newImages);
    setImageURLs(newImageURLs);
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
  
  const onSubmit = (values: z.infer<typeof formSchema>) => {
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
          <div className="mb-8">
            <div className="flex justify-between items-center">
              {[...Array(totalSteps)].map((_, index) => (
                <div key={index} className="flex-1 flex items-center">
                  <div 
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center font-medium mr-2",
                      index + 1 === currentStep 
                        ? "bg-primary text-primary-foreground"
                        : index + 1 < currentStep
                          ? "bg-primary/20 text-primary"
                          : "bg-muted text-muted-foreground"
                    )}
                  >
                    {index + 1 < currentStep ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div 
                      className={cn(
                        "h-1 rounded-full",
                        index < currentStep - 1
                          ? "bg-primary"
                          : "bg-muted"
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-between mt-2">
              <span className="text-sm font-medium">Car Details</span>
              <span className="text-sm font-medium">Photos</span>
              <span className="text-sm font-medium">Review</span>
            </div>
          </div>
          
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
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="make"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Make</FormLabel>
                              <FormControl>
                                <Select
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select make" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="toyota">Toyota</SelectItem>
                                    <SelectItem value="honda">Honda</SelectItem>
                                    <SelectItem value="hyundai">Hyundai</SelectItem>
                                    <SelectItem value="kia">Kia</SelectItem>
                                    <SelectItem value="ford">Ford</SelectItem>
                                    <SelectItem value="mercedes">Mercedes-Benz</SelectItem>
                                    <SelectItem value="bmw">BMW</SelectItem>
                                    <SelectItem value="audi">Audi</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="model"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Model</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g. RAV4" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="year"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Year</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g. 2022" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="price"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Daily Price (RWF)</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g. 45000" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Monthly Discount Section */}
                      <div className="border p-4 rounded-md bg-muted/20">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <Percent className="h-5 w-5 text-primary" />
                            <h3 className="font-medium">Monthly Rental Discount</h3>
                          </div>
                          <FormField
                            control={form.control}
                            name="monthlyDiscountEnabled"
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={(checked) => {
                                      handleMonthlyDiscountToggle(checked);
                                      field.onChange(checked);
                                    }}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        {monthlyDiscountEnabled && (
                          <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                              Offer a discount for renters who book your car for a full month (30 days).
                              This can attract long-term renters and increase your car's occupancy rate.
                            </p>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <FormField
                                control={form.control}
                                name="monthlyDiscountPercentage"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Discount Percentage (%)</FormLabel>
                                    <FormControl>
                                      <Input
                                        type="number"
                                        min="0"
                                        max="50"
                                        placeholder="e.g. 15"
                                        {...field}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              
                              <div className="space-y-2">
                                <p className="text-sm font-medium text-muted-foreground">Monthly Price Preview</p>
                                <div className="border rounded-md p-3 bg-background">
                                  {watchPrice ? (
                                    <div className="flex flex-col gap-1">
                                      <div className="flex justify-between">
                                        <span className="text-sm text-muted-foreground">Regular monthly price:</span>
                                        <span className="text-sm">RWF {parseInt(watchPrice) * 30}</span>
                                      </div>
                                      {monthlyDiscountEnabled && watchDiscountPercentage && (
                                        <>
                                          <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">Discount ({watchDiscountPercentage}%):</span>
                                            <span className="text-sm text-red-500">- RWF {Math.round((parseInt(watchPrice) * 30 * parseInt(watchDiscountPercentage)) / 100)}</span>
                                          </div>
                                          <div className="flex justify-between font-medium pt-1 border-t">
                                            <span>Monthly price:</span>
                                            <span>RWF {calculateMonthlyPrice()}</span>
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-sm text-muted-foreground">Enter daily price first</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select location" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="kigali">Kigali</SelectItem>
                                  <SelectItem value="butare">Butare</SelectItem>
                                  <SelectItem value="gisenyi">Gisenyi</SelectItem>
                                  <SelectItem value="musanze">Musanze</SelectItem>
                                  <SelectItem value="nyagatare">Nyagatare</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-3 gap-4">
                        <FormField
                          control={form.control}
                          name="seats"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Seats</FormLabel>
                              <FormControl>
                                <Select
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Seats" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="2">2</SelectItem>
                                    <SelectItem value="4">4</SelectItem>
                                    <SelectItem value="5">5</SelectItem>
                                    <SelectItem value="7">7</SelectItem>
                                    <SelectItem value="8+">8+</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="fuel"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Fuel Type</FormLabel>
                              <FormControl>
                                <Select
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Fuel" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="gasoline">Gasoline</SelectItem>
                                    <SelectItem value="diesel">Diesel</SelectItem>
                                    <SelectItem value="electric">Electric</SelectItem>
                                    <SelectItem value="hybrid">Hybrid</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="transmission"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Transmission</FormLabel>
                              <FormControl>
                                <Select
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Transmission" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="automatic">Automatic</SelectItem>
                                    <SelectItem value="manual">Manual</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Tell potential renters about your car..."
                                rows={4}
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              Include key features, condition, and any special instructions
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}
                  
                  {/* Step 2: Image Upload */}
                  {currentStep === 2 && (
                    <div className="space-y-6">
                      <div className="text-center p-8 border-2 border-dashed rounded-md">
                        <div className="mx-auto w-12 h-12 bg-muted/50 flex items-center justify-center rounded-full mb-4">
                          <Upload className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium">Upload Car Photos</h3>
                        <p className="text-sm text-muted-foreground mt-1 mb-4">
                          Drag and drop your images here or click to browse
                        </p>
                        <Input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageUpload}
                          className="hidden"
                          id="car-images"
                        />
                        <Button
                          type="button"
                          onClick={() => document.getElementById("car-images")?.click()}
                        >
                          Select Images
                        </Button>
                        <p className="text-xs text-muted-foreground mt-4">
                          You can upload up to 6 images. PNG, JPG formats accepted.
                        </p>
                      </div>
                      
                      {imageURLs.length > 0 && (
                        <div>
                          <h3 className="text-sm font-medium mb-3">
                            {imageURLs.length} {imageURLs.length === 1 ? 'image' : 'images'} selected
                          </h3>
                          <div className="grid grid-cols-3 gap-4">
                            {imageURLs.map((url, index) => (
                              <div key={index} className="relative">
                                <img
                                  src={url}
                                  alt={`Car Image ${index + 1}`}
                                  className="w-full h-32 object-cover rounded-md"
                                />
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6"
                                  onClick={() => removeImage(index)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                            {imageURLs.length < 6 && (
                              <button
                                type="button"
                                className="flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-md hover:border-primary/50 transition-colors"
                                onClick={() => document.getElementById("car-images")?.click()}
                              >
                                <Plus className="h-6 w-6 text-muted-foreground mb-1" />
                                <span className="text-sm text-muted-foreground">Add More</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Step 3: Review */}
                  {currentStep === 3 && (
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
                              <span className="font-medium capitalize">{form.getValues("make")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Model:</span>
                              <span className="font-medium">{form.getValues("model")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Year:</span>
                              <span className="font-medium">{form.getValues("year")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Location:</span>
                              <span className="font-medium capitalize">{form.getValues("location")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Price:</span>
                              <span className="font-medium">RWF {form.getValues("price")} per day</span>
                            </div>
                            
                            {/* Monthly Discount Review */}
                            {form.getValues("monthlyDiscountEnabled") && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Monthly Discount:</span>
                                <span className="font-medium">{form.getValues("monthlyDiscountPercentage")}% off (RWF {calculateMonthlyPrice()} for 30 days)</span>
                              </div>
                            )}
                            
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Seats:</span>
                              <span className="font-medium">{form.getValues("seats")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Fuel Type:</span>
                              <span className="font-medium capitalize">{form.getValues("fuel")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Transmission:</span>
                              <span className="font-medium capitalize">{form.getValues("transmission")}</span>
                            </div>
                          </div>
                          
                          <div className="mt-4">
                            <h4 className="text-sm font-medium mb-2">Description</h4>
                            <p className="text-sm text-muted-foreground">
                              {form.getValues("description")}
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
