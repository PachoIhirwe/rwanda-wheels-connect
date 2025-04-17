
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
      console.log("Starting complete database cleanup...");
      
      // Pass both preserveSession flag and adminId to ensure admin session remains active
      const { data, error } = await supabase.functions.invoke('clean-database', {
        method: 'POST',
        body: { 
          preserveSession: true, 
          adminId: session.user.id,
          completeReset: true // New flag for complete reset including all users except admin
        }
      });
      
      if (error) {
        console.error("Function error:", error);
        throw new Error(`Function error: ${error.message}`);
      } else {
        console.log("Function response:", data);
      }
      
      toast({
        title: "Success",
        description: "Database reset successful. All listings, bookings, users, and stats have been reset.",
      });
      
      // Close the dialog
      setIsOpen(false);
      
      // Reload the page to reflect changes, but with a delay to ensure toast is visible
      // This should maintain the admin session since we're using preserveSession: true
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
            <AlertDialogTitle>Reset Database</AlertDialogTitle>
            <AlertDialogDescription>
              This action will completely reset the system by removing all car listings, bookings, users (except admin), 
              and resetting all statistics. This action cannot be undone.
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
                  Resetting...
                </>
              ) : (
                "Reset Database"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default DatabaseCleanupButton;
