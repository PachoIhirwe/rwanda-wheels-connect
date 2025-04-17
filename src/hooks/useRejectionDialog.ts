
import { useState } from "react";

export const useRejectionDialog = () => {
  const [rejectionNote, setRejectionNote] = useState("");
  const [rejectCarId, setRejectCarId] = useState<string | null>(null);
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);
  
  const openRejectionDialog = (carId: string) => {
    setRejectCarId(carId);
    setRejectionNote("");
    setRejectionDialogOpen(true);
  };
  
  const closeRejectionDialog = () => {
    setRejectionDialogOpen(false);
    setRejectCarId(null);
  };
  
  return {
    rejectionNote,
    setRejectionNote,
    rejectCarId,
    rejectionDialogOpen,
    setRejectionDialogOpen,
    openRejectionDialog,
    closeRejectionDialog
  };
};
