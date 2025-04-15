
import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface FormStepsProps {
  currentStep: number;
  totalSteps: number;
}

export const FormSteps = ({ currentStep, totalSteps }: FormStepsProps) => {
  return (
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
  );
};
