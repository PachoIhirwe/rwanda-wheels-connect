
import { supabase } from "@/integrations/supabase/client";

export interface SendNotificationParams {
  to: string;
  subject: string;
  message: string;
  name?: string;
}

export const sendEmailNotification = async ({
  to,
  subject,
  message,
  name
}: SendNotificationParams): Promise<{ success: boolean; error?: string }> => {
  try {
    const { data, error } = await supabase.functions.invoke("send-notification", {
      body: { to, subject, message, name }
    });

    if (error) {
      throw new Error(error.message);
    }

    return { success: true };
  } catch (error: any) {
    console.error("Failed to send notification:", error);
    return { success: false, error: error.message };
  }
};
