
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { Trash2, Loader2 } from "lucide-react";

// Define valid table names for type safety
type TableName = "agreement_records" | "bookings" | "car_images" | "cars" | "profiles";

// Define a separate type for views
type ViewName = "limited_profiles";

const DatabaseCleanupButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { session } = useAuth();

  const handleCleanDatabase = async () => {
    if (!session) {
      toast({
        title: "Error",
        description: "You must be logged in as admin to perform this action",
        variant: "destructive"
      });
      return;
    }
    
    setIsLoading(true);
    
    try {
      console.log("Starting database cleanup...");
      
      // First, directly delete from each table to ensure immediate cleanup
      const tables: TableName[] = ['agreement_records', 'bookings', 'car_images', 'cars'];
      
      for (const table of tables) {
        const { error } = await supabase
          .from(table)
          .delete()
          .neq('id', 'x'); // Trick to delete all rows
          
        if (error) {
          console.warn(`Warning: Direct delete from ${table} failed:`, error);
        } else {
          console.log(`Successfully cleared ${table} table directly`);
        }
      }
      
      // Handle limited_profiles view separately
      const { error: limitedProfilesError } = await supabase
        .from('limited_profiles' as ViewName)
        .delete()
        .neq('id', 'x');
        
      if (limitedProfilesError) {
        console.warn(`Warning: Direct delete from limited_profiles failed:`, limitedProfilesError);
      } else {
        console.log(`Successfully cleared limited_profiles view directly`);
      }
      
      // Then call the function for more thorough cleanup
      const { data, error } = await supabase.functions.invoke('clean-database', {
        method: 'POST',
        body: {}
      });
      
      if (error) {
        console.error("Function error:", error);
        throw new Error(`Function error: ${error.message}`);
      } else {
        console.log("Function response:", data);
      }
      
      toast({
        title: "Success",
        description: "Database cleaned successfully. All listings and user data have been removed.",
      });
      
      // Close the dialog
      setIsOpen(false);
      
      // Reload the page to reflect changes
      setTimeout(() => {
        window.location.reload();
      }, 1500);
      
    } catch (error: any) {
      console.error("Error cleaning database:", error);
      toast({
        title: "Error",
        description: error.message || "An error occurred while cleaning the database",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button 
        variant="destructive" 
        size="sm" 
        className="ml-auto"
        onClick={() => setIsOpen(true)}
      >
        <Trash2 className="mr-2 h-4 w-4" />
        Clear All Data
      </Button>
      
      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear Database</AlertDialogTitle>
            <AlertDialogDescription>
              This action will remove all car listings, bookings, and user data (except the admin account).
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleCleanDatabase();
              }}
              disabled={isLoading}
              className="bg-destructive text-destructive-foreground"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Clearing...
                </>
              ) : (
                "Clear All Data"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default DatabaseCleanupButton;
