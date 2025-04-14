
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

/**
 * Records that an agreement has been shown to a user
 * @param bookingId - The ID of the booking associated with the agreement
 * @param userType - Whether the user is an owner or renter
 */
export const recordAgreementShown = async (
  bookingId: string,
  userType: "owner" | "renter"
) => {
  try {
    // Check if a record already exists
    const { data: existingRecord } = await supabase
      .from("agreement_records")
      .select("*")
      .eq("booking_id", bookingId)
      .single();

    if (existingRecord) {
      // Record exists, update the appropriate field
      await supabase
        .from("agreement_records")
        .update({
          [userType === "owner" ? "owner_signed" : "renter_signed"]: true,
          updated_at: new Date().toISOString(),
        })
        .eq("booking_id", bookingId);
    } else {
      // Create a new record
      await supabase.from("agreement_records").insert({
        booking_id: bookingId,
        [userType === "owner" ? "owner_signed" : "renter_signed"]: true,
      });
    }

    return true;
  } catch (error) {
    console.error("Error recording agreement shown:", error);
    toast({
      title: "Error",
      description: "Failed to record agreement acceptance. Please try again.",
      variant: "destructive",
    });
    return false;
  }
};

/**
 * Checks if an agreement has been shown to a particular user
 * @param bookingId - The ID of the booking
 * @param userType - Whether the user is an owner or renter
 */
export const hasAgreementBeenShown = async (
  bookingId: string,
  userType: "owner" | "renter"
) => {
  try {
    const { data } = await supabase
      .from("agreement_records")
      .select(userType === "owner" ? "owner_signed" : "renter_signed")
      .eq("booking_id", bookingId)
      .single();
    
    return data && data[userType === "owner" ? "owner_signed" : "renter_signed"];
  } catch (error) {
    console.error("Error checking if agreement has been shown:", error);
    return false;
  }
};
