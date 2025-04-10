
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
import { Search, ArrowUpRight, FileDown, CheckCircle, XCircle } from "lucide-react";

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

const getStatusBadge = (status: string) => {
  switch (status) {
    case "pending":
      return <Badge variant="outline" className="bg-yellow-50 text-amber-700 hover:bg-yellow-50">Pending</Badge>;
    case "approved":
      return <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50">Approved</Badge>;
    case "rejected":
      return <Badge variant="outline" className="bg-red-50 text-red-700 hover:bg-red-50">Rejected</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const CarListingsTab = () => {
  return (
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
  );
};

export default CarListingsTab;
