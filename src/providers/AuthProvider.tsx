
import { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  userType: string | null;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isLoading: true,
  userType: null,
  signOut: async () => {},
  refreshUser: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userType, setUserType] = useState<string | null>(null);
  const { toast } = useToast();
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  // Track if this is the initial page load
  const [isInitialPageLoad, setIsInitialPageLoad] = useState(true);

  useEffect(() => {
    console.log("AuthProvider initializing...");
    let authStateSubscription: { unsubscribe: () => void } | null = null;
    
    // Initialize authentication
    const initAuth = async () => {
      try {
        // First check for existing session
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          throw sessionError;
        }
        
        if (sessionData?.session) {
          console.log("Initial session found:", sessionData.session.user.email);
          setSession(sessionData.session);
          setUser(sessionData.session.user);
          
          // Fetch user type from profiles table
          await fetchUserType(sessionData.session.user.id);
        } else {
          console.log("No initial session found");
        }
      } catch (error: any) {
        console.error("Error checking session:", error.message);
      } finally {
        setIsLoading(false);
        setInitialLoadComplete(true);
      }
      
      // Then set up auth state listener
      authStateSubscription = supabase.auth.onAuthStateChange(
        async (event, newSession) => {
          console.log("Auth state changed:", event, newSession?.user?.email);
          
          if (newSession) {
            setSession(newSession);
            setUser(newSession.user);
            
            // Fetch user type on auth state change (when not initial page load)
            if (!isInitialPageLoad || event === 'SIGNED_IN') {
              setTimeout(() => {
                fetchUserType(newSession.user.id);
              }, 0);
            }
          } else {
            setSession(null);
            setUser(null);
            setUserType(null);
          }

          // Only show toast for explicit sign in/out actions, not on page refresh or initial load
          // And only after initial load is complete
          if (initialLoadComplete && !isInitialPageLoad) {
            if (event === 'SIGNED_IN') {
              toast({
                title: 'Signed in successfully',
                description: `Welcome${newSession?.user?.email ? ` ${newSession.user.email}` : ''}!`,
              });
            } else if (event === 'SIGNED_OUT') {
              toast({
                title: 'Signed out',
                description: 'You have been signed out successfully.',
              });
            }
          }
          
          // After handling the first auth state change, mark initial page load as complete
          if (isInitialPageLoad) {
            setIsInitialPageLoad(false);
          }
        }
      ).data.subscription;
    };

    initAuth();

    return () => {
      console.log("AuthProvider cleanup, unsubscribing");
      authStateSubscription?.unsubscribe();
    };
  }, [toast, initialLoadComplete]);

  // Function to fetch user type from profiles
  const fetchUserType = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', userId)
        .single();
        
      if (error) {
        console.error('Error fetching user type:', error);
        return;
      }
      
      if (data) {
        console.log('User type:', data.user_type);
        setUserType(data.user_type);
      }
    } catch (error) {
      console.error('Error in fetchUserType:', error);
    }
  };

  const signOut = async () => {
    try {
      console.log("Signing out...");
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error: any) {
      console.error('Error signing out:', error.message);
      toast({
        title: 'Error signing out',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const refreshUser = async () => {
    try {
      console.log("Refreshing user data...");
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      
      if (data?.user) {
        console.log("User refreshed:", data.user.email);
        setUser(data.user);
        await fetchUserType(data.user.id);
      }
    } catch (error: any) {
      console.error('Error refreshing user:', error.message);
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, isLoading, userType, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};
