
import { createContext, useContext, useEffect, useCallback, useRef } from "react";
import { User, Session } from "@supabase/supabase-js";
import { useAuthState } from "@/hooks/useAuthState";
import { useAuthMethods } from "@/hooks/useAuthMethods";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextProps {
  user: User | null;
  session: Session | null;
  userType: "admin" | "owner" | "renter" | null;
  signUp: (email: string, password: string, metadata?: object) => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signIn: (email: string, password: string) => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signOut: () => Promise<void>;
  isVerified: boolean;
  refreshSession: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextProps>({
  user: null,
  session: null,
  userType: null,
  signUp: async () => ({ error: null, data: null }),
  signIn: async () => ({ error: null, data: null }),
  signOut: async () => {},
  isVerified: false,
  refreshSession: async () => {},
  isLoading: true,
});

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const {
    user,
    session,
    userType,
    isVerified,
    isLoading,
    refreshSession
  } = useAuthState();
  
  const { signUp, signIn, signOut } = useAuthMethods();
  const sessionCheckRef = useRef(false);
  const sessionCheckInProgress = useRef(false);

  // Robust session management with debounce
  const ensureSession = useCallback(async () => {
    // Prevent multiple simultaneous session checks
    if (sessionCheckInProgress.current) {
      console.log("Session check already in progress");
      return;
    }
    
    if (!sessionCheckRef.current) {
      console.log("Initial auth check");
      sessionCheckInProgress.current = true;
      try {
        await refreshSession();
      } finally {
        sessionCheckRef.current = true;
        sessionCheckInProgress.current = false;
      }
    }
  }, [refreshSession]);

  // Add this effect to persist auth state across page refreshes with improved reliability
  useEffect(() => {
    // Initial session check when the component mounts
    ensureSession();
    
    // Set up interval to periodically refresh the session to maintain persistence
    // but less frequently to reduce flickering
    const intervalId = setInterval(() => {
      if (!sessionCheckInProgress.current) {
        console.log("Periodic session refresh");
        refreshSession();
      }
    }, 1800000); // Refresh every 30 minutes (reduced frequency)
    
    // Watch for storage events to handle multi-tab scenarios
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'supabase.auth.token') {
        console.log("Auth storage change detected");
        if (!sessionCheckInProgress.current) {
          refreshSession();
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Configure the Supabase client for better session handling
    const configureClient = async () => {
      try {
        await supabase.auth.onAuthStateChange((event, currentSession) => {
          console.log("Auth state change in provider:", event);
          // Don't trigger refreshes here - handled by the useAuthState hook
        });
      } catch (error) {
        console.error("Error setting up auth listener:", error);
      }
    };
    
    configureClient();
    
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [refreshSession, ensureSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        userType,
        signUp,
        signIn,
        signOut,
        isVerified,
        refreshSession,
        isLoading,
      }}
    >
      {!isLoading && children}
    </AuthContext.Provider>
  );
};
