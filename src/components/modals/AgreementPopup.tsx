
import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FileCheck, Shield } from "lucide-react";

interface AgreementPopupProps {
  open: boolean;
  onClose: () => void;
  userType: "owner" | "renter";
}

const AgreementPopup = ({ open, onClose, userType }: AgreementPopupProps) => {
  const isOwner = userType === "owner";

  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <FileCheck className="h-5 w-5 text-primary" />
            <AlertDialogTitle>
              {isOwner
                ? "Car Owner Agreement Required"
                : "Car Rental Agreement Required"}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-left space-y-4">
            <p>
              Before {isOwner ? "listing your car" : "renting this vehicle"}, 
              please note that you will need to sign a physical agreement in person.
            </p>
            
            <div className="bg-muted/30 p-3 rounded-lg">
              <div className="flex gap-2">
                <Shield className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">This agreement includes:</p>
                  <ul className="text-sm text-muted-foreground list-disc pl-5 mt-1 space-y-1">
                    <li>Documentation of the vehicle's current condition</li>
                    <li>Specific coverage terms for damages</li>
                    <li>Responsibilities of both parties</li>
                    <li>Insurance and liability information</li>
                    {isOwner ? (
                      <li>Terms for listing your vehicle on our platform</li>
                    ) : (
                      <li>Return requirements and late fees</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onClose}>I Understand</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AgreementPopup;
