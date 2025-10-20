
import { supabase } from "@/integrations/supabase/client";

// Comprehensive admin privilege verification with retry logic
export const verifyAdminPrivileges = async () => {
  try {
    console.log("Admin Privilege Check Initiated");
    
    // Ensure we have a valid session
    const { data: sessionData } = await supabase.auth.getSession();
    
    if (!sessionData?.session) {
      console.error("No active session during admin verification");
      return false;
    }
    
    // First try to verify using is_admin in user's metadata
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    
    if (!user) {
      console.error("Could not get user data during admin verification");
      return false;
    }
    
    // Check metadata directly to avoid edge function if possible
    const isAdminEmail = user.email === 'info@rwandawheels.com' || 
                          user.email?.endsWith('@rwandawheels.com');
    const userMetaAdmin = !!user.user_metadata?.is_admin;
    const appMetaAdmin = !!user.app_metadata?.is_admin;
    
    console.log("User metadata admin check:", {
      email: user.email,
      isAdminEmail,
      userMetaAdmin,
      appMetaAdmin
    });
    
    // If any direct checks pass, user is admin
    if (isAdminEmail || userMetaAdmin || appMetaAdmin) {
      console.log("Admin verified through metadata check");
      return true;
    }
    
    // Fall back to edge function for comprehensive check
    console.log("Falling back to edge function for admin verification");
    const { data, error } = await supabase.functions.invoke('is-admin', {
      method: 'POST',
      body: {}
    });
    
    console.log("Admin Edge Function Response:", {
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
    } else {
      console.log("Admin Verification Successful");
    }
    
    return isAdmin;
  } catch (error) {
    console.error("Exception in verifyAdminPrivileges:", error);
    return false;
  }
};

// Create admin user if it doesn't exist
export const createAdminUserIfNeeded = async () => {
  try {
    console.log("Checking if admin user needs to be created");
    
    // First check if admin exists by trying to find their account
    let adminExists = false;
    
    // Try signing in to see if the user exists
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: 'info@rwandawheels.com',
        password: 'Blen@2025',
      });
      
      if (!signInError) {
        console.log("Admin user exists and credentials are valid");
        adminExists = true;
        
        // Sign out immediately to not interfere with user flow
        await supabase.auth.signOut();
      } else if (!signInError.message.includes('Invalid login')) {
        console.log("Unexpected error checking admin:", signInError.message);
      }
    } catch (error) {
      console.error("Error checking if admin exists:", error);
    }
    
    // If admin doesn't exist or we couldn't verify, try to create it
    if (!adminExists) {
      console.log("Admin user doesn't exist or verification failed, creating...");
      
      // Create the admin user
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: 'info@rwandawheels.com',
        password: 'Blen@2025',
        options: {
          data: { is_admin: true },
          emailRedirectTo: window.location.origin,
        }
      });
      
      if (signUpError) {
        // If user already exists error, this is actually okay
        if (signUpError.message.includes('User already registered')) {
          console.log("Admin user already exists");
          return true;
        }
        
        console.error("Error creating admin user:", signUpError);
        return false;
      }
      
      console.log("Admin user created successfully:", signUpData);
      
      // Also try using admin API to set email as confirmed
      try {
        await supabase.functions.invoke('is-admin', {
          method: 'POST',
          body: {}
        });
      } catch (error) {
        console.error("Failed to confirm admin email:", error);
      }
      
      return true;
    }
    
    // User exists
    return true;
  } catch (error) {
    console.error("Error in createAdminUserIfNeeded:", error);
    return false;
  }
};

// Ensure admin metadata is correctly set with multiple approaches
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
      
      // First method: Update user_metadata
      const { error: metadataError } = await supabase.auth.updateUser({
        data: { is_admin: true }
      });
      
      if (metadataError) {
        console.error("Metadata update failed:", metadataError);
      } else {
        console.log("Successfully updated user metadata");
      }
      
      // Second method: Invoke is-admin function to sync metadata
      try {
        await supabase.functions.invoke('is-admin', {
          method: 'POST',
          body: {}
        });
        console.log("Successfully synchronized admin metadata with edge function");
      } catch (error) {
        console.error("Error invoking is-admin function:", error);
      }
      
      // Wait a moment for changes to propagate
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Verify the changes were applied
      const { data: updatedUserData } = await supabase.auth.getUser();
      const isAdminFlagSet = !!updatedUserData?.user?.user_metadata?.is_admin;
      
      console.log("Admin metadata verification:", {
        isSet: isAdminFlagSet,
        email: updatedUserData?.user?.email
      });
      
      return isAdminFlagSet;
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
      await supabase.functions.invoke('is-admin', {
        method: 'POST',
        body: {}
      });
      console.log("Successfully updated admin metadata via edge function");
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
