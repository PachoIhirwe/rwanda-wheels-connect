
import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { 
  Car, User, CreditCard, CalendarDays, Settings, LogOut,
  Menu, X, PlusCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/hooks/use-toast';

interface UserDashboardLayoutProps {
  children: React.ReactNode;
}

const UserDashboardLayout = ({ children }: UserDashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { user, userType, signOut, session, refreshSession } = useAuth();
  const { toast } = useToast();
  const sessionCheckRef = useRef(false);
  const sessionCheckInProgress = useRef(false);
  
  // More robust session check with debounce
  const checkSession = useCallback(async () => {
    if (sessionCheckInProgress.current) {
      return;
    }
    
    if (!sessionCheckRef.current) {
      sessionCheckInProgress.current = true;
      try {
        // Perform initial session check
        await refreshSession();
      } finally {
        sessionCheckRef.current = true;
        sessionCheckInProgress.current = false;
      }
    }
  }, [refreshSession]);
  
  // Check authentication status on mount and refresh
  useEffect(() => {
    checkSession();
    
    // Set up session check on visibility change (when tab becomes active)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkSession();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [checkSession]);
  
  // If not authenticated, redirect to auth page
  if (!user || !session) {
    console.log("Redirecting from UserDashboardLayout to auth page");
    return <Navigate to="/auth" replace />;
  }
  
  // Handle sign out with proper navigation and session cleanup
  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out",
        description: "You have been signed out successfully"
      });
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Error signing out:", error);
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive"
      });
    }
  };
  
  const navItems = [
    {
      title: 'My Cars',
      href: '/dashboard',
      icon: <Car className="h-5 w-5" />,
    },
    {
      title: 'My Bookings',
      href: '/dashboard/bookings',
      icon: <CalendarDays className="h-5 w-5" />,
    },
    {
      title: 'Payments',
      href: '/dashboard/payments',
      icon: <CreditCard className="h-5 w-5" />,
    },
    {
      title: 'Profile',
      href: '/dashboard/profile',
      icon: <User className="h-5 w-5" />,
    },
    {
      title: 'Settings',
      href: '/dashboard/settings',
      icon: <Settings className="h-5 w-5" />,
    },
  ];
  
  // Check if current path matches the nav item
  const isActive = (path: string) => {
    return location.pathname === path || 
           (path !== '/dashboard' && location.pathname.startsWith(path));
  };
  
  return (
    <div className="flex min-h-screen overflow-hidden bg-muted/20">
      {/* Mobile sidebar toggle */}
      {isMobile && (
        <Button 
          variant="outline" 
          size="icon"
          className="fixed bottom-4 right-4 z-50 rounded-full shadow-lg"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      )}
      
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 transform bg-background border-r transition-transform duration-200 ease-in-out",
        isMobile && !sidebarOpen ? "-translate-x-full" : "translate-x-0"
      )}>
        <div className="flex h-16 items-center border-b px-4">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Car className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold">Car Owner Dashboard</span>
          </Link>
        </div>
        
        <div className="py-4">
          <nav className="space-y-1 px-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
                  isActive(item.href)
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                onClick={() => isMobile && setSidebarOpen(false)}
              >
                {item.icon}
                {item.title}
              </Link>
            ))}
            
            <div className="pt-4">
              <Button
                variant="outline"
                className="w-full justify-start gap-2"
                asChild
              >
                <Link to="/list-your-car">
                  <PlusCircle className="h-4 w-4" />
                  Add New Car
                </Link>
              </Button>
            </div>
          </nav>
        </div>
        
        <div className="absolute bottom-0 w-full border-t p-4">
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4" />
            Log out
          </Button>
        </div>
      </aside>
      
      {/* Main content */}
      <div className={cn(
        "flex-1 transition-margin duration-200 ease-in-out",
        !isMobile && "ml-64"
      )}>
        <main className="min-h-screen p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default UserDashboardLayout;
