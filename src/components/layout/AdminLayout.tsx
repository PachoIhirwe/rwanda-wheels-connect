
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { 
  Car, Users, Settings, CreditCard, BarChart, Package,
  Menu, X, LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/providers/AuthProvider';
import { checkFirstAdminLogin, markAdminFirstLoginComplete } from '@/utils/adminSetup';
import PasswordResetDialog from '@/components/admin/PasswordResetDialog';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { user, signOut } = useAuth();
  
  useEffect(() => {
    const checkAdmin = async () => {
      if (user?.email === 'info@rwandawheels.com') {
        const isFirstLogin = await checkFirstAdminLogin(user.email);
        if (isFirstLogin) {
          setShowPasswordReset(true);
        }
      }
    };
    
    checkAdmin();
  }, [user]);
  
  const navItems = [
    {
      title: 'Dashboard',
      href: '/admin',
      icon: <BarChart className="h-5 w-5" />,
    },
    {
      title: 'Car Listings',
      href: '/admin/cars',
      icon: <Car className="h-5 w-5" />,
    },
    {
      title: 'Users',
      href: '/admin/users',
      icon: <Users className="h-5 w-5" />,
    },
    {
      title: 'Bookings',
      href: '/admin/bookings',
      icon: <Package className="h-5 w-5" />,
    },
    {
      title: 'Payments',
      href: '/admin/payments',
      icon: <CreditCard className="h-5 w-5" />,
    },
    {
      title: 'Settings',
      href: '/admin/settings',
      icon: <Settings className="h-5 w-5" />,
    },
  ];
  
  // Check if current path matches the nav item
  const isActive = (path: string) => {
    return location.pathname === path || 
           (path !== '/admin' && location.pathname.startsWith(path));
  };
  
  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };
  
  const handlePasswordResetComplete = () => {
    markAdminFirstLoginComplete();
  };
  
  return (
    <div className="flex min-h-screen overflow-hidden bg-muted/20">
      {/* Password Reset Dialog */}
      <PasswordResetDialog 
        isOpen={showPasswordReset} 
        onOpenChange={setShowPasswordReset}
        onComplete={handlePasswordResetComplete}
      />
      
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
          <Link to="/admin" className="flex items-center gap-2">
            <Car className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold">Admin Panel</span>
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
          </nav>
        </div>
        
        <div className="absolute bottom-0 w-full border-t p-4">
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={handleLogout}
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

export default AdminLayout;
