"use client";

import * as React from "react";
import { Filter, Save, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { SavedFiltersList } from "@/components/customers/saved-filters-list";
import {
  useCreateSavedFilter,
  useDeleteSavedFilter,
  useReorderSavedFilters,
  useSavedFilters,
} from "@/hooks/use-customers";
import { activeFilterCount, emptyFilters, type CustomerFilters, type CustomerStatus } from "@/lib/types";

interface CustomerFiltersPanelProps {
  filters: CustomerFilters;
  onFiltersChange: (filters: CustomerFilters) => void;
  companies: string[];
  /** Optional controlled open state, e.g. so a Cmd+K shortcut elsewhere can open this panel. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const STATUS_OPTIONS: { value: CustomerStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export function CustomerFiltersPanel({
  filters,
  onFiltersChange,
  companies,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
}: CustomerFiltersPanelProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = setControlledOpen ?? setUncontrolledOpen;
  const [saveName, setSaveName] = React.useState("");
  const { toast } = useToast();

  const { data: savedFilters = [] } = useSavedFilters();
  const createSavedFilter = useCreateSavedFilter();
  const reorderSavedFilters = useReorderSavedFilters();
  const deleteSavedFilter = useDeleteSavedFilter();

  const activeCount = activeFilterCount(filters);

  function toggleStatus(value: CustomerStatus, checked: boolean) {
    const next = checked ? [...filters.status, value] : filters.status.filter((s) => s !== value);
    onFiltersChange({ ...filters, status: next });
  }

  function toggleCompany(value: string, checked: boolean) {
    const next = checked ? [...filters.companies, value] : filters.companies.filter((c) => c !== value);
    onFiltersChange({ ...filters, companies: next });
  }

  async function handleSaveFilter() {
    const name = saveName.trim();
    if (!name) return;
    try {
      await createSavedFilter.mutateAsync({ name, filters });
      toast({ title: "Filter saved", description: `"${name}" is now available in your saved filters.` });
      setSaveName("");
    } catch {
      toast({ title: "Couldn't save filter", variant: "destructive" });
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="relative">
          <Filter className="h-4 w-4" />
          Filters
          {activeCount > 0 && (
            <Badge className="ml-1 h-5 min-w-5 justify-center px-1">{activeCount}</Badge>
          )}
          <kbd className="ml-1 hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block">
            ⌘K
          </kbd>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[340px] p-0" align="start">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 className="text-sm font-semibold">Filters</h3>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-muted-foreground"
            onClick={() => onFiltersChange(emptyFilters)}
            disabled={activeCount === 0}
          >
            Clear All
          </Button>
        </div>

        <div className="max-h-[420px] space-y-5 overflow-y-auto px-4 py-4">
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Status</legend>
            {STATUS_OPTIONS.map((option) => (
              <label key={option.value} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={filters.status.includes(option.value)}
                  onCheckedChange={(checked) => toggleStatus(option.value, checked === true)}
                />
                {option.label}
              </label>
            ))}
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Company</legend>
            <div className="max-h-32 space-y-2 overflow-y-auto pr-1">
              {companies.map((company) => (
                <label key={company} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={filters.companies.includes(company)}
                    onCheckedChange={(checked) => toggleCompany(company, checked === true)}
                  />
                  <span className="truncate">{company}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Date Range (Last Contact)
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="date-from" className="text-xs text-muted-foreground">From</Label>
                <Input
                  id="date-from"
                  type="date"
                  value={filters.dateRange.from ?? ""}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, dateRange: { ...filters.dateRange, from: e.target.value || null } })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="date-to" className="text-xs text-muted-foreground">To</Label>
                <Input
                  id="date-to"
                  type="date"
                  value={filters.dateRange.to ?? ""}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, dateRange: { ...filters.dateRange, to: e.target.value || null } })
                  }
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="phone-filter" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Phone Number
            </Label>
            <Input
              id="phone-filter"
              placeholder="(555) 123-4567"
              value={filters.phone}
              onChange={(e) => onFiltersChange({ ...filters, phone: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="email-filter" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Email Contains
            </Label>
            <Input
              id="email-filter"
              placeholder="e.g. @gmail.com"
              value={filters.email}
              onChange={(e) => onFiltersChange({ ...filters, email: e.target.value })}
            />
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Save Current Filter</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Filter name..."
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSaveFilter()}
              />
              <Button size="icon" variant="outline" onClick={handleSaveFilter} disabled={!saveName.trim()}>
                <Save className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Saved Filters
            </Label>
            <SavedFiltersList
              filters={savedFilters}
              onApply={(f) => onFiltersChange(f.filters)}
              onReorder={(ids) => reorderSavedFilters.mutate(ids)}
              onDelete={(id) => deleteSavedFilter.mutate(id)}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-3">
          <span className="text-xs text-muted-foreground">
            {activeCount > 0 ? `${activeCount} active filter${activeCount > 1 ? "s" : ""}` : "No filters applied"}
          </span>
          <Button size="sm" onClick={() => setOpen(false)}>
            Apply Filters
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
