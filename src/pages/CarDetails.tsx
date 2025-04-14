import { useState } from "react";
import { useParams } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CalendarDays,
  Car,
  ChevronLeft,
  ChevronRight,
  Fuel,
  Info,
  MapPin,
  Star,
  Users,
  MessageCircle,
  Shield,
  CreditCard,
  Wallet,
  BanknoteIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import InPersonPaymentModal from "@/components/payments/InPersonPaymentModal";
import AgreementPopup from "@/components/modals/AgreementPopup";
import { toast } from "@/hooks/use-toast";

const carData = {
  id: 1,
  title: "Toyota RAV4 2022",
  description: "A versatile SUV with ample space for passengers and luggage. Perfect for city driving and countryside exploration in Rwanda.",
  location: "Kigali, Rwanda",
  price: 45000,
  rating: 4.8,
  reviewCount: 24,
  year: 2022,
  seats: 5,
  fuel: "Gasoline",
  transmission: "Automatic",
  features: ["Air conditioning", "Bluetooth", "Backup camera", "Navigation", "USB Port", "Roof rack"],
  owner: {
    name: "Jean Baptiste",
    joinDate: "March 2021",
    responseRate: 98,
    responseTime: "within 1 hour",
    image: "https://randomuser.me/api/portraits/men/32.jpg"
  },
  images: [
    "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1470&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1542228688-1b668bc02945?q=80&w=1470&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1612051855818-d9281bb22292?q=80&w=1470&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1594188921035-a4256b3a463e?q=80&w=1470&auto=format&fit=crop"
  ],
  reviews: [
    {
      id: 1,
      user: "Marie",
      date: "January 2023",
      rating: 5,
      comment: "The car was in excellent condition and Jean was very helpful. Would rent again!",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg"
    },
    {
      id: 2,
      user: "Emmanuel",
      date: "December 2022",
      rating: 4,
      comment: "Great car for our family trip to Lake Kivu. The only issue was a small delay in pickup.",
      avatar: "https://randomuser.me/api/portraits/men/86.jpg"
    }
  ]
};

const CarDetails = () => {
  const { id } = useParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedDates, setSelectedDates] = useState<{
    from: Date;
    to?: Date;
  }>({
    from: new Date(),
    to: new Date(new Date().setDate(new Date().getDate() + 3))
  });
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [showInPersonPaymentModal, setShowInPersonPaymentModal] = useState(false);
  const [showAgreementPopup, setShowAgreementPopup] = useState(false);
  
  const nextImage = () => {
    setCurrentImageIndex((prevIndex) => 
      prevIndex === carData.images.length - 1 ? 0 : prevIndex + 1
    );
  };
  
  const prevImage = () => {
    setCurrentImageIndex((prevIndex) => 
      prevIndex === 0 ? carData.images.length - 1 : prevIndex - 1
    );
  };
  
  const calculateDays = () => {
    if (!selectedDates.to) return 1;
    const diffTime = selectedDates.to.getTime() - selectedDates.from.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };
  
  const totalDays = calculateDays();
  const basePrice = carData.price * totalDays;
  const serviceFee = basePrice * 0.1; // 10% service fee (would be set by admin)
  const inPersonPaymentFee = paymentMethod === "inPerson" ? 5000 : 0; // Additional fee for in-person payments
  const totalPrice = basePrice + serviceFee + inPersonPaymentFee;

  const handleBookNow = () => {
    setShowAgreementPopup(true);
  };
  
  const handleAgreementClosed = () => {
    setShowAgreementPopup(false);
    
    if (paymentMethod === "inPerson") {
      setShowInPersonPaymentModal(true);
    } else if (paymentMethod === "card") {
      toast({
        title: "Card payment",
        description: "Processing your card payment...",
      });
      
      // Simulate card payment processing
      setTimeout(() => {
        toast({
          title: "Payment successful",
          description: "Your card payment has been processed successfully!",
        });
      }, 2000);
    } else {
      toast({
        title: "Online payment",
        description: "You would be redirected to an online payment gateway here.",
      });
    }
  };

  return (
    <Layout>
      <div className="container py-8">
        <div className="flex items-center text-sm mb-6">
          <a href="/" className="text-muted-foreground hover:text-foreground">
            Home
          </a>
          <span className="mx-2 text-muted-foreground">/</span>
          <a href="/search" className="text-muted-foreground hover:text-foreground">
            Cars
          </a>
          <span className="mx-2 text-muted-foreground">/</span>
          <span className="font-medium">{carData.title}</span>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <h1 className="text-3xl font-bold mb-2 sm:mb-0">{carData.title}</h1>
          <div className="flex items-center">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400 mr-1" />
            <span className="font-semibold mr-1">{carData.rating}</span>
            <span className="text-muted-foreground">({carData.reviewCount} reviews)</span>
          </div>
        </div>
        
        <div className="flex items-center text-muted-foreground mb-6">
          <MapPin className="h-4 w-4 mr-1" />
          <span>{carData.location}</span>
        </div>
        
        <div className="relative mb-8 overflow-hidden rounded-xl">
          <div className="aspect-[16/9] w-full overflow-hidden">
            <img 
              src={carData.images[currentImageIndex]} 
              alt={`${carData.title} - Image ${currentImageIndex + 1}`} 
              className="w-full h-full object-cover transition-all duration-500"
            />
          </div>
          
          <Button
            variant="outline"
            size="icon"
            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm hover:bg-white"
            onClick={prevImage}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          
          <Button
            variant="outline"
            size="icon"
            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm hover:bg-white"
            onClick={nextImage}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
          
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
            {carData.images.map((_, index) => (
              <button
                key={index}
                className={cn(
                  "w-2 h-2 rounded-full transition-colors",
                  currentImageIndex === index ? "bg-white" : "bg-white/50"
                )}
                onClick={() => setCurrentImageIndex(index)}
                aria-label={`View image ${index + 1}`}
              />
            ))}
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="col-span-2">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-xl font-semibold">
                  {carData.year} {carData.title}
                </h2>
                <p className="text-muted-foreground">
                  Hosted by {carData.owner.name}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full overflow-hidden">
                <img 
                  src={carData.owner.image} 
                  alt={carData.owner.name}
                  className="w-full h-full object-cover" 
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
              <div className="flex flex-col items-center justify-center p-4 bg-muted/30 rounded-lg">
                <Users className="h-5 w-5 mb-1" />
                <span className="font-medium">{carData.seats} seats</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 bg-muted/30 rounded-lg">
                <Fuel className="h-5 w-5 mb-1" />
                <span className="font-medium">{carData.fuel}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 bg-muted/30 rounded-lg">
                <Car className="h-5 w-5 mb-1" />
                <span className="font-medium">{carData.transmission}</span>
              </div>
            </div>
            
            <Tabs defaultValue="details">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="features">Features</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="pt-6">
                <h3 className="text-lg font-semibold mb-2">About this car</h3>
                <p className="text-muted-foreground mb-6">
                  {carData.description}
                </p>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h4 className="font-medium">Insurance & Protection</h4>
                      <p className="text-sm text-muted-foreground">
                        This car comes with comprehensive insurance coverage included in the price. 
                        You are covered for accidents, theft, and damage.
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="features" className="pt-6">
                <h3 className="text-lg font-semibold mb-4">Car Features</h3>
                <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                  {carData.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="h-2 w-2 bg-primary rounded-full" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="reviews" className="pt-6">
                <div className="flex items-center gap-2 mb-6">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  <span className="font-semibold">{carData.rating}</span>
                  <span className="text-muted-foreground">
                    ({carData.reviewCount} reviews)
                  </span>
                </div>
                
                <div className="space-y-6">
                  {carData.reviews.map(review => (
                    <div key={review.id} className="pb-6 border-b last:border-0">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden">
                          <img 
                            src={review.avatar} 
                            alt={review.user}
                            className="w-full h-full object-cover" 
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{review.user}</span>
                            <span className="text-sm text-muted-foreground">
                              {review.date}
                            </span>
                          </div>
                          <div className="flex text-amber-400 my-1">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i}
                                className={cn(
                                  "h-4 w-4",
                                  i < review.rating ? "fill-current" : "fill-none"
                                )}
                              />
                            ))}
                          </div>
                          <p className="text-muted-foreground">
                            {review.comment}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
          
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold">RWF {carData.price.toLocaleString()}</span>
                    <span className="text-sm font-normal">/day</span>
                  </div>
                </CardTitle>
                <CardDescription>Book this car</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Trip Dates</label>
                  <Calendar
                    mode="range"
                    selected={selectedDates}
                    onSelect={(range) => {
                      if (range?.from) {
                        setSelectedDates(range);
                      }
                    }}
                    className="border rounded-md p-2"
                    disabled={(date) => date < new Date()}
                  />
                </div>
                
                <div className="mt-6 space-y-4">
                  <div className="flex justify-between">
                    <div className="flex items-center gap-1">
                      <span>RWF {carData.price.toLocaleString()} x {totalDays} days</span>
                      <Info className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <span>RWF {basePrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <div className="flex items-center gap-1">
                      <span>Service fee</span>
                      <Info className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <span>RWF {serviceFee.toLocaleString()}</span>
                  </div>
                  
                  <div className="pt-4">
                    <p className="text-sm font-medium mb-2">Payment Method</p>
                    <RadioGroup 
                      value={paymentMethod} 
                      onValueChange={setPaymentMethod}
                      className="gap-2"
                    >
                      <div className="flex items-center space-x-2 border p-3 rounded-md">
                        <RadioGroupItem value="online" id="online" />
                        <Label htmlFor="online" className="flex items-center gap-2 cursor-pointer">
                          <BanknoteIcon className="h-4 w-4 text-muted-foreground" />
                          <span>Mobile Money</span>
                        </Label>
                      </div>
                      
                      <div className="flex items-center space-x-2 border p-3 rounded-md">
                        <RadioGroupItem value="card" id="card" />
                        <Label htmlFor="card" className="flex items-center gap-2 cursor-pointer">
                          <CreditCard className="h-4 w-4 text-muted-foreground" />
                          <span>Credit/Debit Card</span>
                        </Label>
                      </div>
                      
                      <div className="flex items-center space-x-2 border p-3 rounded-md">
                        <RadioGroupItem value="inPerson" id="inPerson" />
                        <Label htmlFor="inPerson" className="flex items-center gap-2 cursor-pointer">
                          <Wallet className="h-4 w-4 text-muted-foreground" />
                          <span>Cash in Person</span>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                  
                  {paymentMethod === "inPerson" && (
                    <div className="flex justify-between">
                      <div className="flex items-center gap-1">
                        <span>In-person payment fee</span>
                        <Info className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <span>RWF {inPersonPaymentFee.toLocaleString()}</span>
                    </div>
                  )}
                  
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>RWF {totalPrice.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button onClick={handleBookNow} className="w-full">
                  {paymentMethod === "inPerson" 
                    ? "Book & Pay in Person" 
                    : paymentMethod === "card" 
                      ? "Book & Pay with Card" 
                      : "Book & Pay with Mobile Money"}
                </Button>
                <div className="text-center text-sm text-muted-foreground">
                  {paymentMethod === "online" 
                    ? "You'll be directed to mobile money payment" 
                    : paymentMethod === "card" 
                      ? "Your card will be charged securely" 
                      : "Cash payment at pickup"}
                </div>
                <Button variant="outline" className="w-full flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Contact Host
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
        
        <InPersonPaymentModal
          open={showInPersonPaymentModal}
          onClose={() => setShowInPersonPaymentModal(false)}
          bookingDetails={{
            carName: carData.title,
            startDate: selectedDates.from,
            endDate: selectedDates.to || selectedDates.from,
            totalDays,
            basePrice,
            serviceFee,
            inPersonFee: inPersonPaymentFee,
            totalPrice
          }}
        />
        
        <AgreementPopup
          open={showAgreementPopup}
          onClose={handleAgreementClosed}
          userType="renter"
        />
      </div>
    </Layout>
  );
};

export default CarDetails;
