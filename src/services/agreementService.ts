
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
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.error("No authenticated user");
      return false;
    }

    // Check if a record already exists for this user and booking
    const { data: existingRecord } = await supabase
      .from("agreement_records")
      .select("*")
      .eq("booking_id", bookingId)
      .eq("user_id", user.id)
      .eq("agreement_type", userType)
      .maybeSingle();

    if (!existingRecord) {
      // Create a new record
      await supabase.from("agreement_records").insert({
        user_id: user.id,
        booking_id: bookingId,
        agreement_type: userType,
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
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data } = await supabase
      .from("agreement_records")
      .select("*")
      .eq("booking_id", bookingId)
      .eq("user_id", user.id)
      .eq("agreement_type", userType)
      .maybeSingle();
    
    return !!data;
  } catch (error) {
    console.error("Error checking if agreement has been shown:", error);
    return false;
  }
};
