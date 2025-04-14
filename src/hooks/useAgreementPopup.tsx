
import { useState } from 'react';

export function useAgreementPopup() {
  const [isAgreementPopupOpen, setIsAgreementPopupOpen] = useState(false);
  
  const showAgreementPopup = () => {
    setIsAgreementPopupOpen(true);
  };
  
  const hideAgreementPopup = () => {
    setIsAgreementPopupOpen(false);
  };
  
  return {
    isAgreementPopupOpen,
    showAgreementPopup,
    hideAgreementPopup,
  };
}
