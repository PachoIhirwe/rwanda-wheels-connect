
import { useState, useEffect } from "react";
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

  const refreshSession = async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error("Error refreshing session:", error);
    } else {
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
    }
  };

  useEffect(() => {
    // Initial session check
    refreshSession();
    
    // Set up auth state change listener
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        console.log("Auth state changed:", event);
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        
        if (event === 'SIGNED_IN' && currentSession?.user) {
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
        } else if (event === 'SIGNED_OUT') {
          setUserType(null);
          setIsVerified(false);
        }
      }
    );
    
    setLoading(false);
    
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  return {
    user,
    session,
    userType,
    isVerified,
    isLoading: loading,
    refreshSession,
  };
};
