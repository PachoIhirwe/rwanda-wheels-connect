
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface UserTypeSelectorProps {
  initialUserType: string | null;
}

const UserTypeSelector = ({ initialUserType }: UserTypeSelectorProps) => {
  const [userType, setUserType] = useState(initialUserType || 'renter');
  const [isSaving, setIsSaving] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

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
      
      setUserType(type);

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

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Type</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Label>Select your user type</Label>
        <div className="grid grid-cols-2 gap-4 pt-2">
          <Button
            type="button"
            variant={userType === 'renter' ? 'default' : 'outline'}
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
            variant={userType === 'owner' ? 'default' : 'outline'}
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
      </CardContent>
      {isSaving && (
        <CardFooter>
          <div className="flex items-center text-sm text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Updating...
          </div>
        </CardFooter>
      )}
    </Card>
  );
};

export default UserTypeSelector;
