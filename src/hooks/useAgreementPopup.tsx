
import { useState, useEffect } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { recordAgreementShown } from "@/services/agreementService";

export interface AgreementPopupOptions {
  bookingId?: string;
  userType: "owner" | "renter";
  skipCheck?: boolean;
}

export function useAgreementPopup() {
  const [isAgreementPopupOpen, setIsAgreementPopupOpen] = useState(false);
  const [currentOptions, setCurrentOptions] = useState<AgreementPopupOptions | null>(null);
  
  const showAgreementPopup = (options: AgreementPopupOptions) => {
    setCurrentOptions(options);
    setIsAgreementPopupOpen(true);
  };
  
  const hideAgreementPopup = async () => {
    setIsAgreementPopupOpen(false);
    
    // If we have a booking ID, record that the user has seen the agreement
    if (currentOptions?.bookingId) {
      await recordAgreementShown(
        currentOptions.bookingId,
        currentOptions.userType
      );
    }
  };
  
  // Check if the agreement has already been shown for a booking
  const checkAgreementStatus = async (bookingId: string, userType: "owner" | "renter") => {
    try {
      const { data } = await supabase
        .from("agreement_records")
        .select(userType === "owner" ? "owner_signed" : "renter_signed")
        .eq("booking_id", bookingId)
        .single();
      
      return data && data[userType === "owner" ? "owner_signed" : "renter_signed"];
    } catch (error) {
      return false; // If there's an error, assume the agreement hasn't been shown
    }
  };

  // Helper to show the agreement popup if it hasn't been shown before
  const showAgreementIfNeeded = async (options: AgreementPopupOptions) => {
    if (options.skipCheck) {
      showAgreementPopup(options);
      return;
    }

    if (options.bookingId) {
      const hasBeenShown = await checkAgreementStatus(options.bookingId, options.userType);
      if (!hasBeenShown) {
        showAgreementPopup(options);
      }
    } else {
      // If no booking ID is provided, just show the agreement
      showAgreementPopup(options);
    }
  };
  
  return {
    isAgreementPopupOpen,
    showAgreementPopup,
    hideAgreementPopup,
    showAgreementIfNeeded,
    currentOptions,
  };
}
