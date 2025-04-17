import { supabase } from "@/integrations/supabase/client";

// Comprehensive admin privilege verification
export const verifyAdminPrivileges = async () => {
  try {
    console.log("Comprehensive Admin Privilege Check Initiated");
    
    // Ensure we have a valid session
    const { data: sessionData } = await supabase.auth.getSession();
    
    if (!sessionData?.session) {
      console.error("CRITICAL: No active session during admin verification");
      return false;
    }
    
    // Call the is-admin edge function with enhanced logging
    const { data, error } = await supabase.functions.invoke('is-admin', {
      method: 'POST',
      body: {}
    });
    
    console.log("Admin Verification Response:", {
      data,
      error,
      isAdmin: data?.isAdmin
    });
    
    if (error) {
      console.error("Edge Function Verification Error:", error);
      return false;
    }
    
    // Comprehensive admin check
    const isAdmin = data?.isAdmin === true;
    
    if (!isAdmin) {
      console.warn("Admin Verification Failed. Debug Info:", data?.debug);
    }
    
    return isAdmin;
  } catch (error) {
    console.error("Exception in verifyAdminPrivileges:", error);
    return false;
  }
};

// Ensure admin metadata is correctly set
export const ensureAdminMetadata = async () => {
  try {
    console.log("Ensuring Admin Metadata...");
    const { data: userData, error: userError } = await supabase.auth.getUser();
    
    if (userError || !userData.user) {
      console.error("User retrieval failed during metadata ensure:", userError);
      return false;
    }
    
    const isAdminEmail = 
      userData.user.email === 'info@rwandawheels.com' || 
      userData.user.email?.endsWith('@rwandawheels.com');
    
    if (isAdminEmail) {
      console.log("Updating admin metadata for:", userData.user.email);
      
      const { error: metadataError } = await supabase.auth.updateUser({
        data: { is_admin: true }
      });
      
      if (metadataError) {
        console.error("Metadata update failed:", metadataError);
        return false;
      }
      
      // Invoke is-admin function to sync metadata
      await supabase.functions.invoke('is-admin', {
        method: 'POST',
        body: {}
      });
      
      return true;
    }
    
    return false;
  } catch (error) {
    console.error("Error in ensureAdminMetadata:", error);
    return false;
  }
};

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
    
    // Explicitly set admin metadata flags in both user and app metadata
    const { error: metadataError } = await supabase.auth.updateUser({
      data: { is_admin: true }
    });
    
    if (metadataError) {
      console.error("Warning: Failed to update admin metadata:", metadataError);
      // Continue anyway since password was updated
    }
    
    // Try to update app_metadata using the admin API (will only work in edge function context)
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (userData?.user) {
        await supabase.functions.invoke('is-admin', {
          body: {},
        });
      }
    } catch (error) {
      console.error("Failed to update app metadata:", error);
    }
    
    markAdminFirstLoginComplete();
    return true;
  } catch (error) {
    console.error("Error resetting admin password:", error);
    return false;
  }
};
