
import { createContext, useContext } from "react";
import { User, Session } from "@supabase/supabase-js";
import { useAuthState } from "@/hooks/useAuthState";
import { useAuthMethods } from "@/hooks/useAuthMethods";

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
