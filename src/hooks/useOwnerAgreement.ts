
import { useEffect } from 'react';
import { useAgreement } from '@/providers/AgreementProvider';

export function useOwnerAgreement(carId?: string) {
  const { showAgreementIfNeeded } = useAgreement();
  
  useEffect(() => {
    // Show the owner agreement when they're listing a car
    // In a real implementation, you would use a real booking ID
    // For now, we'll use "new-car-" + the car ID if available
    const pseudoBookingId = carId ? `new-car-${carId}` : 'new-car-listing';
    
    showAgreementIfNeeded({
      bookingId: pseudoBookingId,
      userType: "owner",
      skipCheck: !carId // Always show for new listings
    });
  }, [showAgreementIfNeeded, carId]);
}
