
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
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Loader2, 
  Search, 
  FileDown, 
  User, 
  Car, 
  Trash2, 
  AlertTriangle,
  RefreshCcw
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserProfile | null>(null);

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
      let authUsers: any[] = [];
      try {
        const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
        if (!authError && authData && authData.users) {
          authUsers = authData.users;
        }
      } catch (error) {
        console.error("Error fetching user emails:", error);
        // Continue with the data we have
      }

      // Get car counts per owner
      const { data: carCountData, error: carsError } = await supabase
        .from('cars')
        .select('owner_id, id');
        
      if (carsError) {
        console.error("Error fetching car counts:", carsError);
      }

      // Aggregate car counts
      const carCounts: Record<string, number> = {};
      if (carCountData) {
        carCountData.forEach((car) => {
          carCounts[car.owner_id] = (carCounts[car.owner_id] || 0) + 1;
        });
      }

      // Get booking counts per renter
      const { data: bookingCountData, error: bookingsError } = await supabase
        .from('bookings')
        .select('renter_id, id');
        
      if (bookingsError) {
        console.error("Error fetching booking counts:", bookingsError);
      }

      // Aggregate booking counts
      const bookingCounts: Record<string, number> = {};
      if (bookingCountData) {
        bookingCountData.forEach((booking) => {
          bookingCounts[booking.renter_id] = (bookingCounts[booking.renter_id] || 0) + 1;
        });
      }

      // Map email to profiles
      const formattedUsers: UserProfile[] = profiles.map(profile => {
        const userAuth = authUsers.find(u => u.id === profile.id);
        
        return {
          id: profile.id,
          first_name: profile.first_name || '',
          last_name: profile.last_name || '',
          email: userAuth?.email || 'Unknown',
          phone: profile.phone || '',
          user_type: profile.user_type || 'renter',
          created_at: profile.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Unknown',
          car_count: carCounts[profile.id] || 0,
          booking_count: bookingCounts[profile.id] || 0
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

  const toggleSelectUser = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId) 
        : [...prev, userId]
    );
  };

  const handleDeleteSingleUser = (user: UserProfile) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteSelectedUsers = () => {
    if (selectedUsers.length > 0) {
      setDeleteDialogOpen(true);
    } else {
      toast({
        title: "No users selected",
        description: "Please select at least one user to delete",
        variant: "default"
      });
    }
  };

  const deleteUsers = async () => {
    setIsDeleting(true);
    
    try {
      const userIds = userToDelete ? [userToDelete.id] : selectedUsers;
      
      // Delete from auth.users which will cascade to profiles
      for (const userId of userIds) {
        // Delete from auth schema using admin function
        await supabase.auth.admin.deleteUser(userId);
        
        // As a fallback, also try to delete from profiles directly
        await supabase.from('profiles').delete().eq('id', userId);
      }
      
      toast({
        title: "Success",
        description: userToDelete 
          ? "User has been deleted successfully" 
          : `${selectedUsers.length} users have been deleted successfully`,
      });
      
      // Clear selections
      setSelectedUsers([]);
      setUserToDelete(null);
      
      // Refresh the user list
      fetchUsers();
      
    } catch (error) {
      console.error("Error deleting users:", error);
      toast({
        title: "Error",
        description: "Failed to delete users. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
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
          {selectedUsers.length > 0 && (
            <Button 
              variant="destructive" 
              size="sm" 
              className="h-9"
              onClick={handleDeleteSelectedUsers}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete ({selectedUsers.length})
            </Button>
          )}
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
                <TableHead className="w-[50px]">
                  <span className="sr-only">Select</span>
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Joined Date</TableHead>
                <TableHead>Cars</TableHead>
                <TableHead>Bookings</TableHead>
                <TableHead className="w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-6 text-muted-foreground">
                    No users found
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <Checkbox 
                        checked={selectedUsers.includes(user.id)} 
                        onCheckedChange={() => toggleSelectUser(user.id)}
                      />
                    </TableCell>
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
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive"
                        onClick={() => handleDeleteSingleUser(user)}
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete {user.first_name}</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-destructive mr-2" />
              {userToDelete ? 'Delete User' : 'Delete Selected Users'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {userToDelete 
                ? `Are you sure you want to delete ${userToDelete.first_name} ${userToDelete.last_name}? This action cannot be undone.`
                : `Are you sure you want to delete ${selectedUsers.length} selected users? This action cannot be undone.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                deleteUsers();
              }}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default UsersTab;
