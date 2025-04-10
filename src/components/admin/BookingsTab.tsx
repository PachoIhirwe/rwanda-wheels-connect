
import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Search, ArrowUpRight, FileDown } from "lucide-react";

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

const getStatusBadge = (status: string) => {
  switch (status) {
    case "pending":
      return <Badge variant="outline" className="bg-yellow-50 text-amber-700 hover:bg-yellow-50">Pending</Badge>;
    case "confirmed":
      return <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50">Confirmed</Badge>;
    case "canceled":
      return <Badge variant="outline" className="bg-red-50 text-red-700 hover:bg-red-50">Canceled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const BookingsTab = () => {
  return (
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
  );
};

export default BookingsTab;
