
import React, { createContext, useContext, ReactNode } from 'react';
import AgreementPopup from '@/components/modals/AgreementPopup';
import { useAgreementPopup, AgreementPopupOptions } from '@/hooks/useAgreementPopup';

interface AgreementContextType {
  showAgreement: (options: AgreementPopupOptions) => void;
  showAgreementIfNeeded: (options: AgreementPopupOptions) => Promise<void>;
}

const AgreementContext = createContext<AgreementContextType | null>(null);

export const useAgreement = () => {
  const context = useContext(AgreementContext);
  if (!context) {
    throw new Error('useAgreement must be used within an AgreementProvider');
  }
  return context;
};

export const AgreementProvider = ({ children }: { children: ReactNode }) => {
  const {
    isAgreementPopupOpen,
    hideAgreementPopup,
    showAgreementPopup,
    showAgreementIfNeeded,
    currentOptions,
  } = useAgreementPopup();

  return (
    <AgreementContext.Provider 
      value={{ 
        showAgreement: showAgreementPopup,
        showAgreementIfNeeded
      }}
    >
      {children}
      {isAgreementPopupOpen && currentOptions && (
        <AgreementPopup
          open={isAgreementPopupOpen}
          onClose={hideAgreementPopup}
          userType={currentOptions.userType}
        />
      )}
    </AgreementContext.Provider>
  );
};
