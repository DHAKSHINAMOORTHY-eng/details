"use client";

import { Download, Plus, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CustomerFiltersPanel } from "@/components/customers/customer-filters-panel";
import type { CustomerFilters } from "@/lib/types";

interface CustomersToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  filters: CustomerFilters;
  onFiltersChange: (filters: CustomerFilters) => void;
  companies: string[];
  onAddCustomer: () => void;
  filtersOpen: boolean;
  onFiltersOpenChange: (open: boolean) => void;
  onExportCsv: () => void;
  isExporting?: boolean;
}

export function CustomersToolbar({
  search,
  onSearchChange,
  filters,
  onFiltersChange,
  companies,
  onAddCustomer,
  filtersOpen,
  onFiltersOpenChange,
  onExportCsv,
  isExporting,
}: CustomersToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name, email, or company..."
          className="pl-9 pr-8"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <CustomerFiltersPanel
          filters={filters}
          onFiltersChange={onFiltersChange}
          companies={companies}
          open={filtersOpen}
          onOpenChange={onFiltersOpenChange}
        />
        <Button variant="outline" onClick={onExportCsv} disabled={isExporting}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
        <Button onClick={onAddCustomer}>
          <Plus className="h-4 w-4" />
          Add Customer
        </Button>
      </div>
    </div>
  );
}
