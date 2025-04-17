
import { useState, useEffect } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface ProfileData {
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  user_type: string | null;
  id_verified: boolean | null;
  license_verified: boolean | null;
}

export const useUserProfile = () => {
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
  const { toast } = useToast();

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

  const refreshProfile = async () => {
    if (!user) return;
    
    setIsLoading(true);
    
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
      console.error('Error refreshing profile:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    profile,
    isLoading,
    refreshProfile,
  };
};
