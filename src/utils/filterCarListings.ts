
import { CarListing } from "@/types/admin";

export const filterCarListings = (
  listings: CarListing[],
  searchTerm: string
): CarListing[] => {
  if (!searchTerm.trim()) return listings;
  
  const lowercaseSearch = searchTerm.toLowerCase();
  
  return listings.filter(listing => {
    const carName = `${listing.make} ${listing.model}`.toLowerCase();
    const ownerName = listing.owner 
      ? `${listing.owner.first_name} ${listing.owner.last_name}`.toLowerCase() 
      : '';
    const location = listing.location.toLowerCase();
    
    return carName.includes(lowercaseSearch) ||
      ownerName.includes(lowercaseSearch) ||
      location.includes(lowercaseSearch);
  });
};
