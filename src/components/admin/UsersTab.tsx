
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, FileDown, User, Car } from "lucide-react";

interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  user_type: string;
  created_at: string;
  car_count?: number;
  booking_count?: number;
}

const UsersTab = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const [userType, setUserType] = useState<'all' | 'owner' | 'renter'>('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      // First get all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Now get user emails from auth
      const { data: users, error: usersError } = await supabase.auth.admin.listUsers();
      
      if (usersError) {
        console.error("Error fetching user emails:", usersError);
        // Continue with the data we have
      }

      // Get car counts for each user
      const { data: carCounts, error: carsError } = await supabase
        .from('cars')
        .select('owner_id, count')
        .group('owner_id');
        
      if (carsError) {
        console.error("Error fetching car counts:", carsError);
      }

      // Get booking counts for each user
      const { data: bookingCounts, error: bookingsError } = await supabase
        .from('bookings')
        .select('renter_id, count')
        .group('renter_id');
        
      if (bookingsError) {
        console.error("Error fetching booking counts:", bookingsError);
      }

      // Map email to profiles
      const formattedUsers: UserProfile[] = profiles.map(profile => {
        const userAuth = users?.data?.find(u => u.id === profile.id);
        const carCount = carCounts?.find(c => c.owner_id === profile.id)?.count || 0;
        const bookingCount = bookingCounts?.find(b => b.renter_id === profile.id)?.count || 0;
        
        return {
          id: profile.id,
          first_name: profile.first_name || '',
          last_name: profile.last_name || '',
          email: userAuth?.email || 'Unknown',
          phone: profile.phone || '',
          user_type: profile.user_type || 'renter',
          created_at: profile.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Unknown',
          car_count: Number(carCount),
          booking_count: Number(bookingCount)
        };
      });

      setUsers(formattedUsers);

    } catch (error) {
      console.error("Error fetching users:", error);
      toast({
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const filteredUsers = users.filter(user => {
    // First filter by userType
    if (userType === 'owner' && user.user_type !== 'owner') return false;
    if (userType === 'renter' && user.user_type !== 'renter') return false;
    
    // Then filter by search term
    return (
      user.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleExport = () => {
    const headers = ["First Name", "Last Name", "Email", "Phone", "User Type", "Joined Date", "Cars", "Bookings"];
    const csvContent = 
      headers.join(",") + 
      "\n" + 
      filteredUsers.map(user => 
        `"${user.first_name}","${user.last_name}","${user.email}","${user.phone}","${user.user_type}","${user.created_at}","${user.car_count}","${user.booking_count}"`
      ).join("\n");
      
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `users-${userType}-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getUserTypeBadge = (type: string) => {
    switch (type) {
      case "owner":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 hover:bg-blue-50">Car Owner</Badge>;
      case "renter":
        return <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50">Renter</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Platform Users</CardTitle>
          <CardDescription>Manage car owners and renters</CardDescription>
        </div>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search users..."
              className="pl-8 w-[200px]"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <Button variant="outline" size="sm" className="h-9" onClick={handleExport}>
            <FileDown className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" className="mb-6" onValueChange={(value) => setUserType(value as any)}>
          <TabsList>
            <TabsTrigger value="all">All Users</TabsTrigger>
            <TabsTrigger value="owner">Car Owners</TabsTrigger>
            <TabsTrigger value="renter">Renters</TabsTrigger>
          </TabsList>
        </Tabs>
        
        {isLoading ? (
          <div className="flex justify-center items-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Joined Date</TableHead>
                <TableHead>Cars</TableHead>
                <TableHead>Bookings</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                    No users found
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.first_name} {user.last_name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.phone || 'Not provided'}</TableCell>
                    <TableCell>{getUserTypeBadge(user.user_type)}</TableCell>
                    <TableCell>{user.created_at}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Car className="h-4 w-4 mr-1 text-muted-foreground" />
                        <span>{user.car_count}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-1 text-muted-foreground" />
                        <span>{user.booking_count}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default UsersTab;
