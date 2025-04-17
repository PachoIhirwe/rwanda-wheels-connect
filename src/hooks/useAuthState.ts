
import { useState, useEffect, useCallback } from "react";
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

  const refreshSession = useCallback(async () => {
    try {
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
        
        // Check if user is admin
        try {
          const { data: isAdmin } = await supabase.rpc('is_admin');
          if (isAdmin) {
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
    } catch (error) {
      console.error("Unexpected error in refreshSession:", error);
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
                  
                  // Check if user is admin
                  try {
                    const { data: isAdmin } = await supabase.rpc('is_admin');
                    if (isAdmin) {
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
        
        // Then do initial session check
        await refreshSession();
        
        return () => {
          authListener.subscription.unsubscribe();
        };
      } finally {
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
