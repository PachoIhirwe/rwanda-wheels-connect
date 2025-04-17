
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

/**
 * Hook for authentication methods (sign up, sign in, sign out)
 */
export const useAuthMethods = () => {
  const { toast } = useToast();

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
  };

  return {
    signUp,
    signIn,
    signOut,
  };
};
