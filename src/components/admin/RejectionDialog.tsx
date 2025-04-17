
import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface RejectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReject: (note: string) => Promise<void>;
  isProcessing: boolean;
}

const RejectionDialog = ({ 
  open, 
  onOpenChange, 
  onReject, 
  isProcessing 
}: RejectionDialogProps) => {
  const [rejectionNote, setRejectionNote] = useState("");

  const handleReject = async () => {
    await onReject(rejectionNote);
    setRejectionNote("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject Car Listing</DialogTitle>
          <DialogDescription>
            Please provide a reason for the rejection. This will be shared with the car owner.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          placeholder="Enter rejection reason..."
          value={rejectionNote}
          onChange={(e) => setRejectionNote(e.target.value)}
          className="min-h-[100px]"
        />
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            onClick={handleReject}
            disabled={isProcessing}
            variant="destructive"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Rejecting...
              </>
            ) : (
              "Reject Listing"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RejectionDialog;
