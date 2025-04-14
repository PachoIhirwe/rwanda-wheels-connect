
import { useEffect } from 'react';
import { useAgreement } from '@/providers/AgreementProvider';

export function useRenterAgreement(carId?: string) {
  const { showAgreementIfNeeded } = useAgreement();
  
  useEffect(() => {
    if (!carId) return;
    
    // Show the renter agreement when viewing car details
    // In a real implementation, you would use a real booking ID
    // For now, we'll use "rental-inquiry-" + the car ID
    const pseudoBookingId = `rental-inquiry-${carId}`;
    
    showAgreementIfNeeded({
      bookingId: pseudoBookingId,
      userType: "renter"
    });
  }, [showAgreementIfNeeded, carId]);
}
