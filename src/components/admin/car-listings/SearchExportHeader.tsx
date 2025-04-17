
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileDown, Search } from "lucide-react";

interface SearchExportHeaderProps {
  searchTerm: string;
  handleSearch: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleExport: () => void;
}

const SearchExportHeader = ({
  searchTerm,
  handleSearch,
  handleExport,
}: SearchExportHeaderProps) => {
  return (
    <div className="flex items-center space-x-2">
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search listings..."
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
  );
};

export default SearchExportHeader;
