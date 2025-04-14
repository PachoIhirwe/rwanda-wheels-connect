
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Calendar, CreditCard, Wallet, Info } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface InPersonPaymentModalProps {
  open: boolean;
  onClose: () => void;
  bookingDetails: {
    carName: string;
    startDate: Date;
    endDate: Date;
    totalDays: number;
    basePrice: number;
    serviceFee: number;
    inPersonFee: number;
    totalPrice: number;
  };
}

const InPersonPaymentModal = ({ 
  open, 
  onClose, 
  bookingDetails 
}: InPersonPaymentModalProps) => {
  
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleConfirm = () => {
    // This would connect to your backend in a real implementation
    setTimeout(() => {
      toast({
        title: "Booking confirmed",
        description: "Your in-person payment has been registered. The owner will be notified.",
      });
      onClose();
    }, 1000);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>In-Person Payment Confirmation</DialogTitle>
          <DialogDescription>
            You've chosen to pay in person at pickup. Please review the details below.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="flex items-center justify-between">
            <span className="font-medium">{bookingDetails.carName}</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>
              {formatDate(bookingDetails.startDate)} - {formatDate(bookingDetails.endDate)}
            </span>
            <span className="text-sm text-muted-foreground">
              ({bookingDetails.totalDays} days)
            </span>
          </div>
          
          <Separator />
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm">Base price</span>
              <span>RWF {bookingDetails.basePrice.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Service fee</span>
              <span>RWF {bookingDetails.serviceFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <span className="text-sm">In-person payment fee</span>
                <Info className="h-3.5 w-3.5 ml-1 text-muted-foreground" />
              </div>
              <span>RWF {bookingDetails.inPersonFee.toLocaleString()}</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center font-medium">
              <span>Total (to be paid in cash)</span>
              <span>RWF {bookingDetails.totalPrice.toLocaleString()}</span>
            </div>
          </div>
          
          <div className="bg-muted/30 p-3 rounded-lg">
            <div className="flex gap-2">
              <Wallet className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Payment Instructions</p>
                <p className="text-xs text-muted-foreground">
                  Please arrive with the exact amount in cash. The car owner will verify payment
                  before handing over the keys. A receipt will be provided.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter className="flex sm:justify-between">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} className="gap-1">
            <CheckCircle className="h-4 w-4" />
            Confirm Booking
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default InPersonPaymentModal;
