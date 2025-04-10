import { useState } from "react";
import AdminLayout from "@/components/layout/AdminLayout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import {
  Car,
  Users,
  CreditCard,
  BarChart3,
  Search,
  ArrowUpRight,
  FileDown,
  Percent,
  Settings,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign,
} from "lucide-react";

// Mock data for charts
const revenueData = [
  { month: "Jan", amount: 2500000 },
  { month: "Feb", amount: 3100000 },
  { month: "Mar", amount: 4200000 },
  { month: "Apr", amount: 4800000 },
  { month: "May", amount: 5500000 },
  { month: "Jun", amount: 6700000 },
];

// Mock listings data
const recentListings = [
  {
    id: 1,
    car: "Toyota Land Cruiser",
    owner: "Jean Baptiste",
    location: "Kigali",
    status: "pending",
    date: "2023-04-08",
  },
  {
    id: 2,
    car: "Honda CR-V",
    owner: "Marie Claire",
    location: "Butare",
    status: "approved",
    date: "2023-04-07",
  },
  {
    id: 3,
    car: "Kia Sportage",
    owner: "Emmanuel",
    location: "Gisenyi",
    status: "pending",
    date: "2023-04-06",
  },
  {
    id: 4,
    car: "Mercedes GLC",
    owner: "Alice",
    location: "Kigali",
    status: "rejected",
    date: "2023-04-05",
  },
  {
    id: 5,
    car: "Toyota RAV4",
    owner: "Robert",
    location: "Musanze",
    status: "approved",
    date: "2023-04-04",
  },
];

// Mock recent bookings
const recentBookings = [
  {
    id: 1,
    car: "Toyota Land Cruiser",
    renter: "John Doe",
    startDate: "2023-04-10",
    endDate: "2023-04-14",
    amount: 320000,
    status: "confirmed",
  },
  {
    id: 2,
    car: "Hyundai Tucson",
    renter: "Sarah Smith",
    startDate: "2023-04-12",
    endDate: "2023-04-15",
    amount: 190000,
    status: "confirmed",
  },
  {
    id: 3,
    car: "Honda CR-V",
    renter: "Michael Brown",
    startDate: "2023-04-15",
    endDate: "2023-04-17",
    amount: 150000,
    status: "pending",
  },
  {
    id: 4,
    car: "Kia Sportage",
    renter: "Emily Johnson",
    startDate: "2023-04-16",
    endDate: "2023-04-20",
    amount: 280000,
    status: "canceled",
  },
  {
    id: 5,
    car: "Toyota Fortuner",
    renter: "David Wilson",
    startDate: "2023-04-18",
    endDate: "2023-04-22",
    amount: 300000,
    status: "confirmed",
  },
];

const AdminDashboard = () => {
  const [serviceFee, setServiceFee] = useState(10);
  const [commissionFee, setCommissionFee] = useState(15);
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-50 text-amber-700 hover:bg-yellow-50">Pending</Badge>;
      case "approved":
        return <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50">Approved</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-50 text-red-700 hover:bg-red-50">Rejected</Badge>;
      case "confirmed":
        return <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50">Confirmed</Badge>;
      case "canceled":
        return <Badge variant="outline" className="bg-red-50 text-red-700 hover:bg-red-50">Canceled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  const handleServiceFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 0) {
      setServiceFee(value);
    }
  };

  const handleCommissionFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 0 && value <= 100) {
      setCommissionFee(value);
    }
  };
  
  const handleSaveSettings = () => {
    toast({
      title: "Settings saved",
      description: "Fee settings have been updated successfully.",
    });
  };
  
  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back. Here's an overview of the platform.
        </p>
      </div>
      
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Cars</CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">152</div>
            <p className="text-xs text-muted-foreground">
              +12 from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">
              +89 from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">RWF 6.7M</div>
            <p className="text-xs text-muted-foreground">
              +21.8% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Bookings</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">312</div>
            <p className="text-xs text-muted-foreground">
              +28 from last month
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Tabs content */}
      <Tabs defaultValue="listings" className="mb-8">
        <TabsList className="mb-4">
          <TabsTrigger value="listings">Recent Listings</TabsTrigger>
          <TabsTrigger value="bookings">Recent Bookings</TabsTrigger>
          <TabsTrigger value="settings">Fee Settings</TabsTrigger>
        </TabsList>
        
        {/* Listings Tab */}
        <TabsContent value="listings">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Car Listings</CardTitle>
                <CardDescription>Recent car listings requiring approval</CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search listings..."
                    className="pl-8 w-[200px]"
                  />
                </div>
                <Button variant="outline" size="sm" className="h-9">
                  <FileDown className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Car</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentListings.map((listing) => (
                    <TableRow key={listing.id}>
                      <TableCell>{listing.car}</TableCell>
                      <TableCell>{listing.owner}</TableCell>
                      <TableCell>{listing.location}</TableCell>
                      <TableCell>{getStatusBadge(listing.status)}</TableCell>
                      <TableCell>{listing.date}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                            <ArrowUpRight className="h-4 w-4" />
                          </Button>
                          {listing.status === "pending" && (
                            <>
                              <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-green-700">
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-red-700">
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Bookings Tab */}
        <TabsContent value="bookings">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>Bookings made on the platform</CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search bookings..."
                    className="pl-8 w-[200px]"
                  />
                </div>
                <Button variant="outline" size="sm" className="h-9">
                  <FileDown className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Car</TableHead>
                    <TableHead>Renter</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentBookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>{booking.car}</TableCell>
                      <TableCell>{booking.renter}</TableCell>
                      <TableCell>
                        {booking.startDate} to {booking.endDate}
                      </TableCell>
                      <TableCell>RWF {booking.amount.toLocaleString()}</TableCell>
                      <TableCell>{getStatusBadge(booking.status)}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                            <ArrowUpRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Fee Settings Tab */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Fee Settings</CardTitle>
              <CardDescription>
                Configure platform fees charged to users and car owners
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Service Fee Section */}
              <div className="flex items-center space-x-4 p-4 border rounded-lg">
                <div className="bg-primary/10 rounded-full p-3">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium">Service Fee (Fixed Amount)</p>
                  <p className="text-sm text-muted-foreground">
                    Fixed amount charged to customers per booking
                  </p>
                  <div className="flex items-center mt-2">
                    <span className="text-sm mr-2">RWF</span>
                    <Input 
                      type="number" 
                      value={serviceFee} 
                      onChange={handleServiceFeeChange} 
                      className="w-36 mr-2"
                    />
                  </div>
                </div>
              </div>
              
              {/* Commission Fee Section */}
              <div className="flex items-center space-x-4 p-4 border rounded-lg">
                <div className="bg-primary/10 rounded-full p-3">
                  <Percent className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium">Owner Commission Fee (Percentage)</p>
                  <p className="text-sm text-muted-foreground">
                    Percentage fee charged to car owners on each rental
                  </p>
                  <div className="flex items-center mt-2">
                    <Input 
                      type="number" 
                      value={commissionFee} 
                      onChange={handleCommissionFeeChange} 
                      className="w-20 mr-2"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                </div>
              </div>
              
              <Button onClick={handleSaveSettings} className="w-full sm:w-auto">
                Save Fee Settings
              </Button>
              
              <div className="bg-muted/30 p-4 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium">Fee Information</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      <strong>Service Fee:</strong> A fixed amount in RWF charged to customers on each booking.
                      This fee covers platform usage and customer support.
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      <strong>Commission Fee:</strong> A percentage of the total rental amount that's charged to car owners.
                      This fee helps maintain the platform, marketing, and insurance services.
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Other Settings Section */}
              <div>
                <h3 className="text-lg font-medium mb-4">Other Settings</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Settings className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Payment Settings</p>
                        <p className="text-sm text-muted-foreground">
                          Configure payment options and processing
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">Configure</Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Insurance Settings</p>
                        <p className="text-sm text-muted-foreground">
                          Configure insurance options and coverage
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">Configure</Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Email Notifications</p>
                        <p className="text-sm text-muted-foreground">
                          Configure email templates and notification settings
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">Configure</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

// Additional icons
const Shield = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const Mail = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

export default AdminDashboard;
