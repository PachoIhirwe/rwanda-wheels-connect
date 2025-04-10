
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  Car, Search, User, Menu, X, LogIn
} from 'lucide-react';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isMobile = useIsMobile();
  const { toast } = useToast();
  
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
          <Button variant="ghost" asChild>
            <Link to="/list-your-car">List Your Car</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/how-it-works">How It Works</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/login">
              <LogIn className="mr-2 h-4 w-4" />
              Log in
            </Link>
          </Button>
          <Button asChild>
            <Link to="/signup">Sign up</Link>
          </Button>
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
              <Link 
                to="/list-your-car" 
                className="py-3 px-2 hover:bg-accent rounded-md"
                onClick={() => setIsMenuOpen(false)}
              >
                List Your Car
              </Link>
              <Link 
                to="/how-it-works" 
                className="py-3 px-2 hover:bg-accent rounded-md"
                onClick={() => setIsMenuOpen(false)}
              >
                How It Works
              </Link>
              <Link 
                to="/login"
                className="py-3 px-2 hover:bg-accent rounded-md flex items-center"
                onClick={() => setIsMenuOpen(false)}
              >
                <LogIn className="mr-2 h-4 w-4" />
                Log in
              </Link>
              <div className="mt-4">
                <Button asChild className="w-full">
                  <Link 
                    to="/signup"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign up
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
