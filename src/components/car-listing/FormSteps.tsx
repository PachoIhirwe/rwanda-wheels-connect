
import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Check, Car, Image, ClipboardCheck } from "lucide-react";

interface FormStepsProps {
  currentStep: number;
  totalSteps: number;
}

export const FormSteps = ({ currentStep, totalSteps }: FormStepsProps) => {
  const steps = [
    { name: "Car Details", icon: <Car className="h-4 w-4" /> },
    { name: "Photos", icon: <Image className="h-4 w-4" /> },
    { name: "Review", icon: <ClipboardCheck className="h-4 w-4" /> }
  ];
  
  return (
    <div className="mb-8">
      <div className="flex justify-between items-center">
        {steps.map((step, index) => (
          <div key={index} className="flex-1 flex items-center">
            <div 
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center font-medium mr-2 transition-colors",
                index + 1 === currentStep 
                  ? "bg-primary text-primary-foreground"
                  : index + 1 < currentStep
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
              )}
            >
              {index + 1 < currentStep ? (
                <Check className="h-5 w-5" />
              ) : (
                <span className="flex items-center justify-center">
                  {step.icon}
                </span>
              )}
            </div>
            
            {index < steps.length - 1 && (
              <div className="flex-1">
                <div 
                  className={cn(
                    "h-1 rounded-full transition-colors",
                    index < currentStep - 1
                      ? "bg-primary"
                      : "bg-muted"
                  )}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="flex justify-between mt-2">
        {steps.map((step, index) => (
          <div 
            key={index} 
            className={cn(
              "text-sm font-medium transition-colors",
              index + 1 === currentStep 
                ? "text-primary"
                : index + 1 < currentStep
                  ? "text-primary/70"
                  : "text-muted-foreground"
            )}
          >
            {step.name}
          </div>
        ))}
      </div>
    </div>
  );
};
