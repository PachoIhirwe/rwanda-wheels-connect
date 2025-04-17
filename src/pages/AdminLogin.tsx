
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { checkFirstAdminLogin, ensureAdminMetadata } from "@/utils/adminSetup";
import PasswordResetDialog from "@/components/admin/PasswordResetDialog";
import { Car, Loader2 } from "lucide-react";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      console.log("Attempting login with email:", email);
      
      // Check if the email is the admin email
      const isAdminEmail = email === 'info@rwandawheels.com' || email.endsWith('@rwandawheels.com');
      if (!isAdminEmail) {
        throw new Error("Invalid admin credentials");
      }
      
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
      
      console.log("Login successful, ensuring admin metadata...");
      
      // Ensure admin metadata flags are set
      await ensureAdminMetadata();
      
      console.log("Checking admin privileges...");
      
      // Check if admin using the edge function
      const response = await supabase.functions.invoke('is-admin', {
        body: {},
      });
      
      console.log("Admin check response:", response);
      
      if (response.error) {
        console.error("Admin check error:", response.error);
        throw new Error(`Error verifying admin privileges: ${response.error.message || 'Unknown error'}`);
      }
      
      if (!response.data?.isAdmin) {
        console.error("User is not recognized as admin:", response.data?.debug);
        
        // If we have debug info, use it for more detailed error
        const debugInfo = response.data?.debug ? JSON.stringify(response.data.debug) : 'No debug info available';
        
        // Try one more time to set admin metadata
        await supabase.auth.updateUser({
          data: { is_admin: true }
        });
        
        // Sign out if still not admin after retry
        if (!response.data?.isAdmin) {
          await supabase.auth.signOut();
          throw new Error(`You don't have admin privileges. Debug info: ${debugInfo}`);
        }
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
      console.error("Login error:", error);
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive"
      });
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
