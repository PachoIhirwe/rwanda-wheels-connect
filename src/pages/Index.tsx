
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import CarSearchForm from "@/components/car/CarSearchForm";
import CarGrid from "@/components/car/CarGrid";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Car,
  Shield,
  Clock,
  CheckCircle,
  Star,
} from "lucide-react";

// Mock data - In real app, this would come from an API
const featuredCars = [
  {
    id: 1,
    title: "Toyota RAV4 2022",
    location: "Kigali, Rwanda",
    price: 45000,
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1470&auto=format&fit=crop",
    rating: 4.8,
    year: 2022,
    seats: 5,
    featured: true,
  },
  {
    id: 2,
    title: "Honda CR-V",
    location: "Butare, Rwanda",
    price: 40000,
    image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?q=80&w=1528&auto=format&fit=crop",
    rating: 4.7,
    year: 2021,
    seats: 5,
    featured: true,
  },
  {
    id: 3,
    title: "Mercedes GLC",
    location: "Kigali, Rwanda",
    price: 78000,
    image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1470&auto=format&fit=crop",
    rating: 4.9,
    year: 2023,
    seats: 5,
    featured: true,
  },
  {
    id: 4,
    title: "Jeep Wrangler",
    location: "Musanze, Rwanda",
    price: 65000,
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1470&auto=format&fit=crop",
    rating: 4.6,
    year: 2021,
    seats: 4,
    featured: true,
  }
];

const popularCars = [
  {
    id: 5,
    title: "Hyundai Tucson",
    location: "Kigali, Rwanda",
    price: 38000,
    image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?q=80&w=1528&auto=format&fit=crop",
    rating: 4.5,
    year: 2021,
    seats: 5,
  },
  {
    id: 6,
    title: "Toyota Fortuner",
    location: "Gisenyi, Rwanda",
    price: 52000,
    image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=1470&auto=format&fit=crop",
    rating: 4.7,
    year: 2022,
    seats: 7,
  },
  {
    id: 7,
    title: "Suzuki Jimny",
    location: "Kigali, Rwanda",
    price: 35000,
    image: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?q=80&w=1470&auto=format&fit=crop",
    rating: 4.4,
    year: 2020,
    seats: 4,
  },
  {
    id: 8,
    title: "Kia Sportage",
    location: "Butare, Rwanda",
    price: 42000,
    image: "https://images.unsplash.com/photo-1619767886558-efdc4e4c8418?q=80&w=1372&auto=format&fit=crop",
    rating: 4.6,
    year: 2022,
    seats: 5,
  },
];

// Combine for "all cars" section
const allCars = [...featuredCars, ...popularCars];

const Index = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-purple-700 via-purple-600 to-purple-800 text-white">
        <div 
          className="container mx-auto py-16 md:py-24 px-4 md:px-6 relative z-10"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?q=80&w=1470&auto=format&fit=crop')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundBlendMode: "overlay"
          }}
        >
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Discover the Best Car Rentals in Rwanda
            </h1>
            <p className="text-lg mb-8">
              Rent from local car owners and explore Rwanda with confidence.
              No hidden fees, no hassle.
            </p>
            <div className="bg-white/20 backdrop-blur p-6 rounded-xl">
              <CarSearchForm variant="hero" />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Cars Section */}
      <section className="container py-12 md:py-16">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold">Featured Cars</h2>
            <p className="text-muted-foreground mt-1">
              Hand-picked quality vehicles for your next adventure
            </p>
          </div>
          <Button variant="outline" className="mt-4 md:mt-0" asChild>
            <Link to="/search">View All Cars</Link>
          </Button>
        </div>
        
        <CarGrid cars={featuredCars} />
      </section>

      {/* How it Works */}
      <section className="bg-muted/30 py-12 md:py-16">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-bold">How Rwanda Wheels Works</h2>
            <p className="text-muted-foreground mt-2">
              Simple steps to rent or list your car on our platform
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-background p-6 rounded-lg text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Search & Book</h3>
              <p className="text-muted-foreground">
                Find the perfect car based on your needs and book it instantly through our platform.
              </p>
            </div>
            
            <div className="bg-background p-6 rounded-lg text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Car className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Pick Up & Go</h3>
              <p className="text-muted-foreground">
                Meet the car owner to pick up your rental and start exploring Rwanda.
              </p>
            </div>
            
            <div className="bg-background p-6 rounded-lg text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Return & Review</h3>
              <p className="text-muted-foreground">
                Return the car at the agreed time and leave a review about your experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Cars */}
      <section className="container py-12 md:py-16">
        <h2 className="text-3xl font-bold mb-8">Popular in Rwanda</h2>
        <CarGrid cars={popularCars} />
      </section>

      {/* Become a Host */}
      <section className="bg-primary text-primary-foreground py-12 md:py-16">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-4">
                Own a car? Start earning with Rwanda Wheels
              </h2>
              <p className="text-lg mb-6">
                List your vehicle on our platform and earn extra income by renting it out when you're not using it.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  <span>Free to list your car</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  <span>Set your own availability & pricing</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  <span>Insurance coverage included</span>
                </li>
              </ul>
              <Button size="lg" variant="secondary" asChild>
                <Link to="/list-your-car">List Your Car</Link>
              </Button>
            </div>
            
            <div className="hidden md:block">
              <img 
                src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=1470&auto=format&fit=crop" 
                alt="Car owner with keys" 
                className="rounded-lg shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container py-12 md:py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold">What Our Users Say</h2>
          <p className="text-muted-foreground mt-2">
            Read testimonials from our happy customers
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-background p-6 rounded-lg border">
            <div className="flex text-amber-400 mb-3">
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
            </div>
            <p className="mb-4 italic">
              "Great service and well-maintained cars. The process was smooth from booking to return. Will definitely use again!"
            </p>
            <div className="flex items-center">
              <div className="w-10 h-10 bg-muted rounded-full mr-3"></div>
              <div>
                <p className="font-semibold">Jean Pierre</p>
                <p className="text-sm text-muted-foreground">Kigali</p>
              </div>
            </div>
          </div>
          
          <div className="bg-background p-6 rounded-lg border">
            <div className="flex text-amber-400 mb-3">
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
            </div>
            <p className="mb-4 italic">
              "As a car owner, listing my vehicle has been a great source of extra income. The platform makes it easy to manage bookings."
            </p>
            <div className="flex items-center">
              <div className="w-10 h-10 bg-muted rounded-full mr-3"></div>
              <div>
                <p className="font-semibold">Marie Claire</p>
                <p className="text-sm text-muted-foreground">Butare</p>
              </div>
            </div>
          </div>
          
          <div className="bg-background p-6 rounded-lg border">
            <div className="flex text-amber-400 mb-3">
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
              <Star className="h-5 w-5 fill-current" />
            </div>
            <p className="mb-4 italic">
              "I needed a 4x4 for a trip to Akagera and found the perfect vehicle on Rwanda Wheels. Safe, reliable and affordable!"
            </p>
            <div className="flex items-center">
              <div className="w-10 h-10 bg-muted rounded-full mr-3"></div>
              <div>
                <p className="font-semibold">Emmanuel</p>
                <p className="text-sm text-muted-foreground">Gisenyi</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Safety */}
      <section className="bg-muted/30 py-12 md:py-16">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-3xl font-bold">Trust & Safety</h2>
            <p className="text-muted-foreground mt-2">
              Your security is our top priority
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Insurance Coverage</h3>
              <p className="text-muted-foreground">
                All rentals include comprehensive insurance for worry-free driving.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Verified Users</h3>
              <p className="text-muted-foreground">
                We verify all users to ensure a safe and trustworthy community.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Phone className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">24/7 Support</h3>
              <p className="text-muted-foreground">
                Our customer support team is always available to assist you.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Quality Control</h3>
              <p className="text-muted-foreground">
                All cars meet our quality standards before being listed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Download App - Currently a placeholder section */}
      <section className="container py-12 md:py-16">
        <div className="bg-primary/10 rounded-lg p-8 md:p-12 flex flex-col md:flex-row items-center justify-between">
          <div className="mb-6 md:mb-0 md:mr-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              Download Our App Soon
            </h2>
            <p className="text-muted-foreground mb-6">
              Coming soon! Stay tuned for our mobile app that will make car rental even easier.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button variant="outline" disabled className="flex items-center gap-2">
                <AppleIcon className="h-5 w-5" />
                <span>App Store</span>
              </Button>
              <Button variant="outline" disabled className="flex items-center gap-2">
                <AndroidIcon className="h-5 w-5" />
                <span>Google Play</span>
              </Button>
            </div>
          </div>
          <div className="w-full md:w-1/3">
            <div className="bg-muted rounded-lg h-64 flex items-center justify-center">
              <Smartphone className="h-16 w-16 text-muted-foreground" />
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

// Icon components for app section
const AppleIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 19c-2.3 0-6.4-.2-6.4-4 0-3.6 1-6.5 2.5-9 1.5-2.6 3-3.6 4-3.6s2.4 1 4 3.6c1.5 2.5 2.5 5.4 2.5 9 0 3.8-4.1 4-6.5 4z" />
    <path d="M12 19c-1.7 0-3-1.2-3-2.7 0-1.6 1.3-2.6 3-2.6s3 1 3 2.6c0 1.5-1.3 2.7-3 2.7z" />
  </svg>
);

const AndroidIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M5 16V8c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2v8c0 1.1-.9 2-2 2H7c-1.1 0-2-.9-2-2z" />
    <path d="M12 17v2" />
    <path d="M8 22h8" />
    <path d="M12 7v1" />
  </svg>
);

const Smartphone = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
    <line x1="12" y1="18" x2="12.01" y2="18" />
  </svg>
);

const Search = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const Users = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const Phone = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

export default Index;
