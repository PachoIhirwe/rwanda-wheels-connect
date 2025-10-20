
import { useState, useEffect, useCallback, useRef } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export interface AuthState {
  user: User | null;
  session: Session | null;
  userType: "admin" | "owner" | "renter" | null;
  isVerified: boolean;
  isLoading: boolean;
}

/**
 * Core hook for managing authentication state
 */
export const useAuthState = (): AuthState & {
  refreshSession: () => Promise<void>;
} => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userType, setUserType] = useState<"admin" | "owner" | "renter" | null>(null);
  const [isVerified, setIsVerified] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const refreshInProgress = useRef(false);

  const refreshSession = useCallback(async () => {
    // Prevent multiple simultaneous refreshes
    if (refreshInProgress.current) {
      console.log("Session refresh already in progress");
      return;
    }
    
    refreshInProgress.current = true;
    
    try {
      console.log("Refreshing auth session");
      const { data, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error("Error refreshing session:", error);
        return;
      }
      
      if (!data.session) {
        console.log("No active session found");
        setSession(null);
        setUser(null);
        setUserType(null);
        setIsVerified(false);
        return;
      }
      
      setSession(data.session);
      setUser(data.session?.user ?? null);
      
      if (data.session?.user) {
        const userId = data.session.user.id;
        
        // Check if user is admin by querying user_roles
        try {
          const { data: roleData, error: roleError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', userId)
            .eq('role', 'admin')
            .maybeSingle();
            
          if (!roleError && roleData) {
            setUserType('admin');
            setIsVerified(true);
            return;
          }
        } catch (error) {
          console.error("Error checking admin status:", error);
          // Continue to check user type from profiles
        }
        
        // Get user type from profiles table with retry mechanism
        try {
          let attempts = 0;
          const maxAttempts = 2;
          let profileData = null;
          let profileError = null;
          
          while (attempts < maxAttempts) {
            const response = await supabase
              .from('profiles')
              .select('user_type, id_verified')
              .eq('id', userId)
              .single();
              
            profileData = response.data;
            profileError = response.error;
            
            if (!profileError && profileData) {
              break;
            }
            
            attempts++;
            if (attempts < maxAttempts) {
              // Wait a bit before retrying
              await new Promise(r => setTimeout(r, 500));
            }
          }
            
          if (profileError) {
            console.error("Error fetching user profile after retries:", profileError);
          } else if (profileData) {
            setUserType(profileData.user_type as any || 'renter');
            setIsVerified(profileData.id_verified || false);
          }
        } catch (error) {
          console.error("Error setting user type:", error);
        }
      }
    } catch (error) {
      console.error("Unexpected error in refreshSession:", error);
    } finally {
      refreshInProgress.current = false;
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      setLoading(true);
      
      try {
        // Set up auth state change listener first to catch any changes during initialization
        const { data: authListener } = supabase.auth.onAuthStateChange(
          async (event, currentSession) => {
            console.log("Auth state changed:", event);
            
            if (currentSession) {
              setSession(currentSession);
              setUser(currentSession.user);
              
              // Defer additional operations to avoid deadlocks
              setTimeout(async () => {
                if (currentSession?.user) {
                  const userId = currentSession.user.id;
                  
                  // Check if user is admin by querying user_roles
                  try {
                    const { data: roleData, error: roleError } = await supabase
                      .from('user_roles')
                      .select('role')
                      .eq('user_id', userId)
                      .eq('role', 'admin')
                      .maybeSingle();
                      
                    if (!roleError && roleData) {
                      setUserType('admin');
                      setIsVerified(true);
                      return;
                    }
                  } catch (error) {
                    console.error("Error checking admin status:", error);
                  }
                  
                  // Get user type from profiles table
                  try {
                    const { data: profileData, error: profileError } = await supabase
                      .from('profiles')
                      .select('user_type, id_verified')
                      .eq('id', userId)
                      .single();
                      
                    if (profileError) {
                      console.error("Error fetching user profile:", profileError);
                    } else if (profileData) {
                      setUserType(profileData.user_type as any || 'renter');
                      setIsVerified(profileData.id_verified || false);
                    }
                  } catch (error) {
                    console.error("Error setting user type:", error);
                  }
                }
              }, 0);
            } else if (event === 'SIGNED_OUT') {
              setUser(null);
              setSession(null);
              setUserType(null);
              setIsVerified(false);
            }
          }
        );
        
        // Then do initial session check with a small delay to ensure the client is ready
        setTimeout(async () => {
          await refreshSession();
          setLoading(false);
        }, 100);
        
        return () => {
          authListener.subscription.unsubscribe();
        };
      } catch (error) {
        console.error("Error in auth initialization:", error);
        setLoading(false);
      }
    };
    
    initAuth();
  }, [refreshSession]);

  return {
    user,
    session,
    userType,
    isVerified,
    isLoading: loading,
    refreshSession,
  };
};
