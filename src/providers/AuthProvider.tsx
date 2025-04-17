
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";
import { useToast } from "@/hooks/use-toast";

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
  isLoading: boolean; // Added this missing property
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
  isLoading: true, // Added default value
});

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userType, setUserType] = useState<"admin" | "owner" | "renter" | null>(null);
  const [isVerified, setIsVerified] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const { toast } = useToast();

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

  const signUp = async (email: string, password: string, metadata?: object) => {
    // Modified to not require email verification
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
        data: metadata || {}
      }
    });
    
    // Handle automatic sign-in after signup since we're disabling email verification
    if (!error && data.user && !data.session) {
      console.log("Auto signing in after signup");
      return await signIn(email, password);
    }
    
    return { data, error };
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      console.error("Sign in error:", error);
      
      // Handle common error cases
      if (error.message.includes('Invalid login credentials')) {
        toast({
          title: "Login Failed",
          description: "Invalid email or password. Please try again.",
          variant: "destructive",
        });
      } else if (error.message.includes('Email not confirmed')) {
        toast({
          title: "Email Not Confirmed",
          description: "Please check your inbox and confirm your email before logging in.",
          variant: "default", // Changed from "warning" to "default"
        });
      }
      
      return { data, error };
    }
    
    return { data, error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setUserType(null);
  };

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
        isLoading: loading, // Expose the loading state
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
