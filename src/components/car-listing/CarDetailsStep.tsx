
import { Control } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Percent } from "lucide-react";
import * as z from "zod";

// Car listing form schema (moved from ListYourCar.tsx)
export const carListingFormSchema = z.object({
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

export type CarListingFormValues = z.infer<typeof carListingFormSchema>;

interface CarDetailsStepProps {
  control: Control<CarListingFormValues>;
  watchPrice: string;
  watchDiscountPercentage: string;
  monthlyDiscountEnabled: boolean;
  handleMonthlyDiscountToggle: (checked: boolean) => void;
  calculateMonthlyPrice: () => number;
}

export const CarDetailsStep = ({ 
  control, 
  watchPrice, 
  watchDiscountPercentage, 
  monthlyDiscountEnabled, 
  handleMonthlyDiscountToggle,
  calculateMonthlyPrice 
}: CarDetailsStepProps) => {
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={control}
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
          control={control}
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
          control={control}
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
          control={control}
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
            control={control}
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
                control={control}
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
        control={control}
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
          control={control}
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
          control={control}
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
          control={control}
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
        control={control}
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
  );
};
