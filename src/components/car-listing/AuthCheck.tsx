
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";
import { User } from "@supabase/supabase-js";

interface AuthCheckProps {
  user: User | null;
  children: React.ReactNode;
}

export const AuthCheck = ({ user, children }: AuthCheckProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to list your car",
        variant: "destructive",
      });
      navigate("/auth");
    }
  }, [user, toast, navigate]);
  
  if (!user) {
    return (
      <div className="container py-12 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    );
  }
  
  return <>{children}</>;
};
