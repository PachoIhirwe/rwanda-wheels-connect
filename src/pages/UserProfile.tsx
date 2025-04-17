
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import Layout from '@/components/layout/Layout';
import { Loader2, User, FileCheck } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PersonalInfoForm from '@/components/profile/PersonalInfoForm';
import UserTypeSelector from '@/components/profile/UserTypeSelector';
import IdentityVerification from '@/components/id-verification/IdentityVerification';
import { useUserProfile } from '@/hooks/useUserProfile';

const UserProfile = () => {
  const { user, isLoading: authLoading } = useAuth();
  const { profile, isLoading, refreshProfile } = useUserProfile();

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
          <Tabs defaultValue="personal" className="mb-8">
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
            
            <TabsContent value="personal" className="mt-6 space-y-6">
              <PersonalInfoForm />
              <UserTypeSelector initialUserType={profile.user_type} />
            </TabsContent>
            
            <TabsContent value="verification" className="mt-6 space-y-6">
              {profile.user_type && (
                <IdentityVerification 
                  userType={profile.user_type as "owner" | "renter"}
                  onComplete={refreshProfile}
                />
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </Layout>
  );
};

export default UserProfile;
