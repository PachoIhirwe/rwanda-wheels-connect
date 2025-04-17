
import React from "react";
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
  rejectionDialogOpen: boolean;
  setRejectionDialogOpen: (open: boolean) => void;
  rejectionNote: string;
  setRejectionNote: (note: string) => void;
  handleSubmitRejection: () => void;
}

const RejectionDialog = ({
  rejectionDialogOpen,
  setRejectionDialogOpen,
  rejectionNote,
  setRejectionNote,
  handleSubmitRejection,
}: RejectionDialogProps) => {
  return (
    <Dialog open={rejectionDialogOpen} onOpenChange={setRejectionDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject Car Listing</DialogTitle>
          <DialogDescription>
            Please provide a reason for rejecting this listing. This will be visible to the car owner.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          placeholder="Explain why this listing is being rejected..."
          value={rejectionNote}
          onChange={(e) => setRejectionNote(e.target.value)}
          className="min-h-[100px]"
        />
        <DialogFooter>
          <Button variant="outline" onClick={() => setRejectionDialogOpen(false)}>Cancel</Button>
          <Button 
            variant="destructive" 
            onClick={handleSubmitRejection}
            disabled={!rejectionNote.trim()}
          >
            Reject Listing
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RejectionDialog;
