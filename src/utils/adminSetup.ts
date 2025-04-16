
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// Check if this is the first admin login
export const checkFirstAdminLogin = async (email: string) => {
  if (email !== 'info@rwandawheels.com') {
    return false;
  }
  
  try {
    // Use Local Storage to track if this is the first login
    const hasLoggedIn = localStorage.getItem('admin_first_login_complete');
    
    if (!hasLoggedIn) {
      return true;
    }
    
    return false;
  } catch (error) {
    console.error("Error checking first admin login:", error);
    return false;
  }
};

// Mark admin first login as complete
export const markAdminFirstLoginComplete = () => {
  try {
    localStorage.setItem('admin_first_login_complete', 'true');
  } catch (error) {
    console.error("Error marking admin first login as complete:", error);
  }
};

// Reset admin password
export const resetAdminPassword = async (newPassword: string) => {
  const { toast } = useToast();
  
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;
    
    markAdminFirstLoginComplete();
    return true;
  } catch (error) {
    console.error("Error resetting admin password:", error);
    toast({
      title: "Error",
      description: "Failed to reset admin password. Please try again.",
      variant: "destructive"
    });
    return false;
  }
};
