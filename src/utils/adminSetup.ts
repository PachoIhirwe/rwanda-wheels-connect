
import { supabase } from "@/integrations/supabase/client";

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
  try {
    // First update the user's password
    const { error: passwordError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (passwordError) throw passwordError;
    
    // Explicitly set admin metadata flags
    const { error: metadataError } = await supabase.auth.updateUser({
      data: { is_admin: true }
    });
    
    if (metadataError) {
      console.error("Warning: Failed to update admin metadata:", metadataError);
      // Continue anyway since password was updated
    }
    
    markAdminFirstLoginComplete();
    return true;
  } catch (error) {
    console.error("Error resetting admin password:", error);
    return false;
  }
};

// Verify current user has admin privileges
export const verifyAdminPrivileges = async () => {
  try {
    // Call the is-admin edge function to verify admin status
    const { data, error } = await supabase.functions.invoke('is-admin', {
      body: {},
    });
    
    if (error) {
      console.error("Error verifying admin privileges:", error);
      return false;
    }
    
    // Check the response data - it should always return a 200 now
    if (data?.isAdmin !== true) {
      console.log("Admin check failed with data:", data);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error("Exception verifying admin privileges:", error);
    return false;
  }
};

// Ensure admin metadata is correctly set
export const ensureAdminMetadata = async () => {
  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    
    if (userError || !userData.user) {
      throw userError || new Error("No authenticated user");
    }
    
    if (userData.user.email === 'info@rwandawheels.com' || 
        userData.user.email?.endsWith('@rwandawheels.com')) {
      
      // Update user metadata with admin flag
      const { error: metadataError } = await supabase.auth.updateUser({
        data: { is_admin: true }
      });
      
      if (metadataError) {
        console.error("Warning: Failed to update admin metadata:", metadataError);
      }
      
      return true;
    }
    
    return false;
  } catch (error) {
    console.error("Error ensuring admin metadata:", error);
    return false;
  }
};
