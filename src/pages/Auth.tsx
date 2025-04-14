
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Mail, Phone, Lock } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useAuth } from "@/providers/AuthProvider";

const Auth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [authMode, setAuthMode] = useState<"email" | "phone">("email");
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    otp: "",
  });
  const navigate = useNavigate();
  const { toast } = useToast();
  const { session } = useAuth();

  // If user is already logged in, redirect to home
  if (session) {
    return <Navigate to="/" />;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleOTPChange = (value: string) => {
    setFormData({
      ...formData,
      otp: value,
    });
  };

  const formatRwandaPhoneNumber = (phone: string): string => {
    // Remove all non-digit characters
    let cleaned = phone.replace(/\D/g, "");

    // Check if the number starts with Rwanda country code
    if (!cleaned.startsWith("250")) {
      // If it starts with 0, replace with 250
      if (cleaned.startsWith("0")) {
        cleaned = `250${cleaned.substring(1)}`;
      } else {
        // Otherwise, prepend 250
        cleaned = `250${cleaned}`;
      }
    }

    return cleaned;
  };

  const validatePhone = (phone: string): boolean => {
    const rwandaPhoneRegex = /^(250|07|\+250)[0-9]{8}$/;
    return rwandaPhoneRegex.test(phone);
  };

  const handleSignUp = async () => {
    setIsLoading(true);
    try {
      if (authMode === "email") {
        if (!formData.email || !formData.password) {
          throw new Error("Email and password are required");
        }
        
        if (formData.password !== formData.confirmPassword) {
          toast({
            title: "Passwords do not match",
            description: "Please ensure your passwords match.",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }

        console.log("Attempting to sign up with email:", formData.email);
        const { data, error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
        });

        if (error) throw error;
        
        console.log("Sign up successful:", data);
        toast({
          title: "Account created successfully!",
          description: "Please check your email for verification link.",
        });
      } else {
        // Phone authentication
        const phoneNumber = formatRwandaPhoneNumber(formData.phone);
        
        if (!validatePhone(phoneNumber)) {
          toast({
            title: "Invalid phone number",
            description: "Please enter a valid Rwanda phone number.",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }

        console.log("Attempting to sign in with OTP to phone:", phoneNumber);
        const { error } = await supabase.auth.signInWithOtp({
          phone: phoneNumber,
        });

        if (error) throw error;

        toast({
          title: "OTP sent",
          description: "Please check your phone for the verification code.",
        });
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      toast({
        title: "Error",
        description: error.message || "An error occurred during sign up.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async () => {
    setIsLoading(true);
    try {
      if (authMode === "email") {
        if (!formData.email || !formData.password) {
          throw new Error("Email and password are required");
        }
        
        console.log("Attempting to sign in with email:", formData.email);
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

        if (error) throw error;
        
        console.log("Sign in successful:", data);
        navigate("/");
      } else {
        // Verify OTP
        if (!formData.phone || !formData.otp) {
          throw new Error("Phone number and verification code are required");
        }
        
        console.log("Attempting to verify OTP for phone:", formatRwandaPhoneNumber(formData.phone));
        const { error } = await supabase.auth.verifyOtp({
          phone: formatRwandaPhoneNumber(formData.phone),
          token: formData.otp,
          type: "sms",
        });

        if (error) throw error;

        console.log("OTP verification successful");
        navigate("/");
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      toast({
        title: "Error",
        description: error.message || "An error occurred during sign in.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      console.log("Attempting to sign in with Google");
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth`,
        },
      });

      if (error) throw error;
      
      console.log("Google sign in initiated");
    } catch (error: any) {
      console.error("Google auth error:", error);
      toast({
        title: "Error",
        description: error.message || "An error occurred during sign in with Google.",
        variant: "destructive",
      });
    }
  };

  return (
    <Layout>
      <div className="container max-w-md py-12">
        <div className="space-y-6 rounded-lg border p-6 shadow-md">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Welcome to Rwanda Wheels</h1>
            <p className="text-sm text-muted-foreground">
              Sign in or create an account to continue
            </p>
          </div>

          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="space-y-4 py-4">
              <div className="space-y-4">
                <div className="flex justify-center space-x-4">
                  <Button
                    type="button"
                    variant={authMode === "email" ? "default" : "outline"}
                    onClick={() => setAuthMode("email")}
                    className="flex-1"
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Email
                  </Button>
                  <Button
                    type="button"
                    variant={authMode === "phone" ? "default" : "outline"}
                    onClick={() => setAuthMode("phone")}
                    className="flex-1"
                  >
                    <Phone className="mr-2 h-4 w-4" />
                    Phone
                  </Button>
                </div>

                {authMode === "email" ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="signin-email">Email</Label>
                      <Input
                        id="signin-email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        required
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signin-password">Password</Label>
                      <div className="relative">
                        <Input
                          id="signin-password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          required
                          value={formData.password}
                          onChange={handleChange}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                    <Button
                      className="w-full"
                      onClick={handleSignIn}
                      disabled={isLoading}
                    >
                      {isLoading ? "Signing in..." : "Sign In"}
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="signin-phone">Phone Number</Label>
                      <Input
                        id="signin-phone"
                        name="phone"
                        type="tel"
                        placeholder="07XXXXXXXX"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                      />
                      <p className="text-xs text-muted-foreground">
                        Format: 07XXXXXXXX or 250XXXXXXXXX
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="otp">Verification Code</Label>
                      <InputOTP
                        maxLength={6}
                        value={formData.otp}
                        onChange={handleOTPChange}
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} />
                          <InputOTPSlot index={1} />
                          <InputOTPSlot index={2} />
                          <InputOTPSlot index={3} />
                          <InputOTPSlot index={4} />
                          <InputOTPSlot index={5} />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                    <div className="space-y-2">
                      <Button
                        className="w-full"
                        onClick={handleSignIn}
                        disabled={isLoading || formData.otp.length !== 6}
                      >
                        {isLoading ? "Verifying..." : "Verify & Sign In"}
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={handleSignUp}
                        disabled={isLoading}
                      >
                        {isLoading ? "Sending..." : "Send OTP"}
                      </Button>
                    </div>
                  </>
                )}
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                type="button"
                className="w-full"
                onClick={handleGoogleSignIn}
              >
                <svg
                  className="mr-2 h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                >
                  <path
                    fill="#FFC107"
                    d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
                  />
                  <path
                    fill="#FF3D00"
                    d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
                  />
                  <path
                    fill="#4CAF50"
                    d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
                  />
                  <path
                    fill="#1976D2"
                    d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
                  />
                </svg>
                Sign in with Google
              </Button>
            </TabsContent>

            <TabsContent value="signup" className="space-y-4 py-4">
              <div className="space-y-4">
                <div className="flex justify-center space-x-4">
                  <Button
                    type="button"
                    variant={authMode === "email" ? "default" : "outline"}
                    onClick={() => setAuthMode("email")}
                    className="flex-1"
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Email
                  </Button>
                  <Button
                    type="button"
                    variant={authMode === "phone" ? "default" : "outline"}
                    onClick={() => setAuthMode("phone")}
                    className="flex-1"
                  >
                    <Phone className="mr-2 h-4 w-4" />
                    Phone
                  </Button>
                </div>

                {authMode === "email" ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="signup-email">Email</Label>
                      <Input
                        id="signup-email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        required
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-password">Password</Label>
                      <div className="relative">
                        <Input
                          id="signup-password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          required
                          value={formData.password}
                          onChange={handleChange}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-confirm-password">Confirm Password</Label>
                      <div className="relative">
                        <Input
                          id="signup-confirm-password"
                          name="confirmPassword"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          required
                          value={formData.confirmPassword}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                    <Button
                      className="w-full"
                      onClick={handleSignUp}
                      disabled={isLoading}
                    >
                      {isLoading ? "Creating Account..." : "Create Account"}
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="signup-phone">Phone Number</Label>
                      <Input
                        id="signup-phone"
                        name="phone"
                        type="tel"
                        placeholder="07XXXXXXXX"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                      />
                      <p className="text-xs text-muted-foreground">
                        Format: 07XXXXXXXX or 250XXXXXXXXX
                      </p>
                    </div>
                    <Button
                      className="w-full"
                      onClick={handleSignUp}
                      disabled={isLoading}
                    >
                      {isLoading ? "Sending OTP..." : "Continue with Phone"}
                    </Button>
                  </>
                )}
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                type="button"
                className="w-full"
                onClick={handleGoogleSignIn}
              >
                <svg
                  className="mr-2 h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                >
                  <path
                    fill="#FFC107"
                    d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
                  />
                  <path
                    fill="#FF3D00"
                    d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
                  />
                  <path
                    fill="#4CAF50"
                    d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
                  />
                  <path
                    fill="#1976D2"
                    d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
                  />
                </svg>
                Sign up with Google
              </Button>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
};

export default Auth;
