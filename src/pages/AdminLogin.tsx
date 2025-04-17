
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  checkFirstAdminLogin, 
  ensureAdminMetadata, 
  verifyAdminPrivileges, 
  createAdminUserIfNeeded 
} from "@/utils/adminSetup";
import PasswordResetDialog from "@/components/admin/PasswordResetDialog";
import { Car, Loader2 } from "lucide-react";

const AdminLogin = () => {
  const [email, setEmail] = useState("info@rwandawheels.com"); // Pre-populate admin email
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [checkingAdminUser, setCheckingAdminUser] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Check if admin user exists on component mount and ensure it's created
  useEffect(() => {
    const checkAdminUser = async () => {
      try {
        console.log("Checking for admin user existence...");
        const success = await createAdminUserIfNeeded();
        console.log("Admin user check result:", success ? "Created/Exists" : "Failed");
      } catch (error) {
        console.error("Error checking admin user:", error);
      } finally {
        setCheckingAdminUser(false);
      }
    };
    
    checkAdminUser();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      console.log("Attempting admin login with email:", email);
      
      // Check if the email is the admin email
      const isAdminEmail = email === 'info@rwandawheels.com' || email.endsWith('@rwandawheels.com');
      if (!isAdminEmail) {
        throw new Error("Invalid admin credentials");
      }
      
      // First sign out any existing sessions to ensure a clean login
      console.log("Signing out any existing sessions...");
      await supabase.auth.signOut();
      
      // Now sign in with the provided credentials
      console.log("Signing in with credentials...");
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        console.error("Login error:", error.message);
        throw error;
      }
      
      if (!data?.session) {
        throw new Error("Failed to establish session");
      }
      
      console.log("Login successful, session established");
      
      // Force update user metadata with admin flag - critical for privileges
      console.log("Updating user metadata with admin flag...");
      await supabase.auth.updateUser({
        data: { is_admin: true }
      });
      
      // Ensure admin metadata flags are set (more comprehensive)
      console.log("Ensuring admin metadata is properly set...");
      await ensureAdminMetadata();
      
      // Add a delay to allow auth state to propagate
      console.log("Waiting for auth state to propagate...");
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log("Verifying admin privileges...");
      const isAdmin = await verifyAdminPrivileges();
      
      if (!isAdmin) {
        console.error("User is not recognized as admin after login");
        
        // Try one more time with edge function invocation to sync metadata 
        console.log("Attempting admin verification retry...");
        await supabase.functions.invoke('is-admin', {
          method: 'POST',
          body: {}
        });
        
        // Wait again for propagation
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const retryAdmin = await verifyAdminPrivileges();
        
        if (!retryAdmin) {
          // Sign out if still not admin after retry
          console.error("Admin verification failed after retry");
          await supabase.auth.signOut();
          throw new Error("Admin privileges could not be verified. Please ensure your account has admin access.");
        }
        
        console.log("Admin privileges verified on retry");
      } else {
        console.log("Admin privileges verified on first attempt");
      }
      
      // Check if first login
      const isFirstLogin = await checkFirstAdminLogin(email);
      if (isFirstLogin) {
        setShowResetDialog(true);
      } else {
        toast({
          title: "Login successful",
          description: "Welcome to the admin dashboard",
        });
        navigate("/admin");
      }
    } catch (error: any) {
      console.error("Admin login error:", error);
      toast({
        title: "Login failed",
        description: error.message || "Could not verify admin credentials",
        variant: "destructive"
      });
      // Ensure user is signed out on error
      await supabase.auth.signOut();
    } finally {
      setIsLoading(false);
    }
  };
  
  const handlePasswordResetComplete = () => {
    toast({
      title: "Password reset complete",
      description: "You can now log in with your new password",
    });
    setShowResetDialog(false);
    navigate("/admin");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-2">
            <Car className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-2xl text-center">Admin Login</CardTitle>
          <CardDescription className="text-center">
            Enter your credentials to access the admin dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          {checkingAdminUser ? (
            <div className="flex flex-col items-center justify-center py-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
              <p className="text-sm text-muted-foreground">Checking admin configuration...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Default password for new admin: 12345678
                </p>
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  "Log in"
                )}
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Rwanda Wheels Connect Admin Portal
          </p>
        </CardFooter>
      </Card>
      
      <PasswordResetDialog
        isOpen={showResetDialog}
        onOpenChange={setShowResetDialog}
        onComplete={handlePasswordResetComplete}
      />
    </div>
  );
};

export default AdminLogin;
