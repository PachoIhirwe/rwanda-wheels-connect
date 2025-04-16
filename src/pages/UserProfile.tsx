
import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from '@/hooks/use-toast';
import { Loader2, User, FileCheck } from 'lucide-react';
import IdentityVerification from '@/components/id-verification/IdentityVerification';

interface ProfileData {
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  user_type: string | null;
  id_verified: boolean | null;
  license_verified: boolean | null;
}

const UserProfile = () => {
  const { user, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<ProfileData>({
    first_name: '',
    last_name: '',
    phone: '',
    user_type: 'renter',
    id_verified: false,
    license_verified: false
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("personal");

  const formatRwandaPhoneNumber = (phone: string): string => {
    let cleaned = phone.replace(/\D/g, "");

    if (!cleaned.startsWith("250")) {
      if (cleaned.startsWith("0")) {
        cleaned = `250${cleaned.substring(1)}`;
      } else {
        cleaned = `250${cleaned}`;
      }
    }

    return cleaned;
  };

  const validatePhone = (phone: string): boolean => {
    const rwandaPhoneRegex = /^(250|07|\+250)[0-9]{8}$/;
    return rwandaPhoneRegex.test(phone);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('first_name, last_name, phone, user_type, id_verified, license_verified')
          .eq('id', user.id)
          .maybeSingle();

        if (error) throw error;
        
        if (data) {
          setProfile({
            first_name: data.first_name,
            last_name: data.last_name,
            phone: data.phone,
            user_type: data.user_type || 'renter',
            id_verified: data.id_verified,
            license_verified: data.license_verified
          });
        }
      } catch (error: any) {
        console.error('Error fetching profile:', error.message);
        toast({
          title: 'Error fetching profile',
          description: error.message,
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchProfile();
    } else if (!authLoading) {
      setIsLoading(false);
    }
  }, [user, authLoading, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!profile.phone || !validatePhone(profile.phone)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid Rwanda phone number.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: profile.first_name,
          last_name: profile.last_name,
          phone: formatRwandaPhoneNumber(profile.phone),
        })
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: 'Profile updated',
        description: 'Your profile has been updated successfully.',
      });
    } catch (error: any) {
      console.error('Error updating profile:', error.message);
      toast({
        title: 'Error updating profile',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUserTypeChange = async (type: string) => {
    if (!user) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          user_type: type
        })
        .eq('id', user.id);

      if (error) throw error;
      
      setProfile(prev => ({
        ...prev,
        user_type: type
      }));

      toast({
        title: 'Profile updated',
        description: `You are now registered as a car ${type}.`,
      });
    } catch (error: any) {
      console.error('Error updating user type:', error.message);
      toast({
        title: 'Error updating profile',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!authLoading && !user) {
    return <Navigate to="/auth" />;
  }

  return (
    <Layout>
      <div className="container max-w-3xl py-12">
        <h1 className="mb-6 text-2xl font-bold">Your Profile</h1>
        
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
              <TabsList className="grid grid-cols-2">
                <TabsTrigger value="personal">
                  <User className="mr-2 h-4 w-4" />
                  Personal Information
                </TabsTrigger>
                <TabsTrigger value="verification">
                  <FileCheck className="mr-2 h-4 w-4" />
                  Identity Verification
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="personal" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>
                      Update your personal information here. Your information is private and will not be shared with others.
                    </CardDescription>
                  </CardHeader>
                  <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="first_name">First Name</Label>
                          <Input
                            id="first_name"
                            name="first_name"
                            value={profile.first_name || ''}
                            onChange={handleChange}
                            placeholder="Your first name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="last_name">Last Name</Label>
                          <Input
                            id="last_name"
                            name="last_name"
                            value={profile.last_name || ''}
                            onChange={handleChange}
                            placeholder="Your last name"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          value={user?.email || ''}
                          disabled
                          className="bg-muted"
                        />
                        <p className="text-xs text-muted-foreground">
                          Your email address cannot be changed.
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                          id="phone"
                          name="phone"
                          value={profile.phone || ''}
                          onChange={handleChange}
                          placeholder="250XXXXXXXXX"
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          Format: 07XXXXXXXX or 250XXXXXXXXX (Rwanda)
                        </p>
                      </div>
                      
                      <div className="space-y-2 pt-4">
                        <Label>User Type</Label>
                        <div className="grid grid-cols-2 gap-4 pt-2">
                          <Button
                            type="button"
                            variant={profile.user_type === 'renter' ? 'default' : 'outline'}
                            className="h-auto py-3 justify-start"
                            onClick={() => handleUserTypeChange('renter')}
                            disabled={isSaving}
                          >
                            <div className="flex flex-col items-start text-left">
                              <span className="text-sm font-medium">Car Renter</span>
                              <span className="text-xs text-muted-foreground">I want to rent cars</span>
                            </div>
                          </Button>
                          
                          <Button
                            type="button"
                            variant={profile.user_type === 'owner' ? 'default' : 'outline'}
                            className="h-auto py-3 justify-start"
                            onClick={() => handleUserTypeChange('owner')}
                            disabled={isSaving}
                          >
                            <div className="flex flex-col items-start text-left">
                              <span className="text-sm font-medium">Car Owner</span>
                              <span className="text-xs text-muted-foreground">I want to list my car</span>
                            </div>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                    
                    <CardFooter>
                      <Button type="submit" disabled={isSaving}>
                        {isSaving ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          'Save Changes'
                        )}
                      </Button>
                    </CardFooter>
                  </form>
                </Card>
              </TabsContent>
              
              <TabsContent value="verification" className="mt-6 space-y-6">
                {profile.user_type === 'renter' && (
                  <IdentityVerification 
                    userType="renter"
                  />
                )}
                
                {profile.user_type === 'owner' && (
                  <IdentityVerification 
                    userType="owner"
                  />
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </Layout>
  );
};

export default UserProfile;
