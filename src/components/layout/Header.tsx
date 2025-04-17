
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/providers/AuthProvider";
import { 
  Car, Search, Menu, X, LogIn, UserCircle, LogOut, Bot
} from 'lucide-react';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userType, setUserType] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const { user, signOut } = useAuth();
  
  useEffect(() => {
    const fetchUserType = async () => {
      if (user) {
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('user_type')
            .eq('id', user.id)
            .single();
          
          if (error) {
            console.error("Error fetching user type:", error);
            return;
          }
          
          if (data) {
            setUserType(data.user_type);
          }
        } catch (error) {
          console.error("Failed to fetch user type:", error);
        }
      } else {
        setUserType(null);
      }
    };
    
    fetchUserType();
  }, [user]);
  
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Search functionality",
      description: "Search will be implemented in future updates",
    });
  };

  const handleSignOut = async () => {
    await signOut();
    if (isMenuOpen) {
      setIsMenuOpen(false);
    }
  };

  // Get user initials for avatar
  const getUserInitials = (): string => {
    if (!user) return "?";
    
    if (user.user_metadata?.first_name || user.user_metadata?.last_name) {
      const firstName = user.user_metadata.first_name || "";
      const lastName = user.user_metadata.last_name || "";
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    }
    
    if (user.email) {
      return user.email.charAt(0).toUpperCase();
    }
    
    return "U";
  };

  // Show list car option only for car owners
  const shouldShowListCar = userType === 'owner' || user?.user_metadata?.is_admin === true;
  
  // Show find car option only for renters
  const shouldShowHowItWorks = userType === 'renter' || !userType || user?.user_metadata?.is_admin === true;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background glass-effect">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <Car className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold">Rwanda Wheels</span>
          </Link>
        </div>
        
        {!isMobile && (
          <form onSubmit={handleSearch} className="hidden md:flex w-1/3">
            <div className="relative w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search cars..."
                className="w-full pl-8 bg-background"
              />
            </div>
          </form>
        )}
        
        <nav className="hidden md:flex items-center gap-4">
          {shouldShowListCar && (
            <Button variant="ghost" asChild>
              <Link to="/list-your-car">List Your Car</Link>
            </Button>
          )}
          
          {shouldShowHowItWorks && (
            <Button variant="ghost" asChild>
              <Link to="/how-it-works">How It Works</Link>
            </Button>
          )}
          
          <Button variant="ghost" asChild>
            <Link to="/ai-assistant">
              <Bot className="mr-2 h-4 w-4" />
              AI Assistant
            </Link>
          </Button>
          
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full h-9 w-9 p-0">
                  <Avatar>
                    <AvatarFallback>{getUserInitials()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/user/profile" className="cursor-pointer w-full">
                    <UserCircle className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/user/dashboard" className="cursor-pointer w-full">
                    <Car className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="outline" asChild>
                <Link to="/auth">
                  <LogIn className="mr-2 h-4 w-4" />
                  Log in
                </Link>
              </Button>
              <Button asChild>
                <Link to="/auth">Sign up</Link>
              </Button>
            </>
          )}
        </nav>
        
        <Button 
          variant="ghost" 
          size="icon"
          className="md:hidden"
          onClick={toggleMenu}
        >
          {isMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </Button>
      </div>
      
      {/* Mobile menu */}
      {isMenuOpen && isMobile && (
        <div className="fixed inset-0 top-16 bg-background z-40 animate-fade-in">
          <div className="container py-6 flex flex-col gap-4">
            <form onSubmit={handleSearch} className="w-full">
              <div className="relative w-full">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search cars..."
                  className="w-full pl-8 bg-background"
                />
              </div>
            </form>
            
            <div className="flex flex-col">
              {shouldShowListCar && (
                <Link 
                  to="/list-your-car" 
                  className="py-3 px-2 hover:bg-accent rounded-md"
                  onClick={() => setIsMenuOpen(false)}
                >
                  List Your Car
                </Link>
              )}
              
              {shouldShowHowItWorks && (
                <Link 
                  to="/how-it-works" 
                  className="py-3 px-2 hover:bg-accent rounded-md"
                  onClick={() => setIsMenuOpen(false)}
                >
                  How It Works
                </Link>
              )}
              
              <Link 
                to="/ai-assistant" 
                className="py-3 px-2 hover:bg-accent rounded-md flex items-center"
                onClick={() => setIsMenuOpen(false)}
              >
                <Bot className="mr-2 h-4 w-4" />
                AI Assistant
              </Link>
              
              {user ? (
                <>
                  <Link 
                    to="/user/profile"
                    className="py-3 px-2 hover:bg-accent rounded-md flex items-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <UserCircle className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                  <Link 
                    to="/user/dashboard"
                    className="py-3 px-2 hover:bg-accent rounded-md flex items-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Car className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                  <button 
                    className="py-3 px-2 hover:bg-accent rounded-md flex items-center text-left"
                    onClick={handleSignOut}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/auth"
                    className="py-3 px-2 hover:bg-accent rounded-md flex items-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <LogIn className="mr-2 h-4 w-4" />
                    Log in
                  </Link>
                  <div className="mt-4">
                    <Button asChild className="w-full">
                      <Link 
                        to="/auth"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Sign up
                      </Link>
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
