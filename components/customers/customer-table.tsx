"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, formatDate, initials } from "@/lib/utils";
import type { Customer, PagedResult, SortField, SortState } from "@/lib/types";

interface CustomerTableProps {
  result: PagedResult<Customer> | undefined;
  isLoading: boolean;
  isFetching: boolean;
  sort: SortState;
  onSortChange: (sort: SortState) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onView: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  selectedIds: Set<string>;
  onToggleSelect: (id: string, checked: boolean) => void;
  onToggleSelectAllOnPage: (ids: string[], checked: boolean) => void;
}

const COLUMNS: { field: SortField; label: string; className?: string }[] = [
  { field: "name", label: "Name" },
  { field: "email", label: "Email" },
  { field: "company", label: "Company" },
  { field: "lastContactDate", label: "Last Contact" },
];

export function CustomerTable({
  result,
  isLoading,
  isFetching,
  sort,
  onSortChange,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onDelete,
  selectedIds,
  onToggleSelect,
  onToggleSelectAllOnPage,
}: CustomerTableProps) {
  function handleSort(field: SortField) {
    if (sort.field === field) {
      onSortChange({ field, direction: sort.direction === "asc" ? "desc" : "asc" });
    } else {
      onSortChange({ field, direction: "asc" });
    }
  }

  const customers = result?.data ?? [];
  const total = result?.total ?? 0;
  const totalPages = result?.totalPages ?? 1;
  const pageIds = customers.map((c) => c.id);
  const allOnPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));
  const someOnPageSelected = pageIds.some((id) => selectedIds.has(id));

  return (
    <div className="space-y-4">
      {/* Desktop table */}
      <div className={cn("hidden overflow-hidden rounded-xl border border-border bg-card md:block", isFetching && "opacity-70")}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={allOnPageSelected ? true : someOnPageSelected ? "indeterminate" : false}
                  onCheckedChange={(checked) => onToggleSelectAllOnPage(pageIds, checked === true)}
                  aria-label="Select all rows on this page"
                />
              </TableHead>
              {COLUMNS.map((col) => (
                <TableHead key={col.field}>
                  <button
                    type="button"
                    onClick={() => handleSort(col.field)}
                    className="flex items-center gap-1 hover:text-foreground"
                  >
                    {col.label}
                    <SortIcon active={sort.field === col.field} direction={sort.direction} />
                  </button>
                </TableHead>
              ))}
              <TableHead>Phone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading &&
              Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 8 }).map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full max-w-[140px]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {!isLoading && customers.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center text-sm text-muted-foreground">
                  No customers match your search and filters.
                </TableCell>
              </TableRow>
            )}

            {!isLoading &&
              customers.map((customer) => (
                <TableRow
                  key={customer.id}
                  className="cursor-pointer"
                  data-state={selectedIds.has(customer.id) ? "selected" : undefined}
                  onClick={() => onView(customer)}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selectedIds.has(customer.id)}
                      onCheckedChange={(checked) => onToggleSelect(customer.id, checked === true)}
                      aria-label={`Select ${customer.name}`}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
                        {initials(customer.name)}
                      </div>
                      <span className="font-medium">{customer.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{customer.email}</TableCell>
                  <TableCell>{customer.company || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(customer.lastContactDate)}</TableCell>
                  <TableCell className="text-muted-foreground">{customer.phone}</TableCell>
                  <TableCell>
                    <Badge variant={customer.status === "active" ? "success" : "outline"} className="capitalize">
                      {customer.status}
                    </Badge>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <RowActions customer={customer} onView={onView} onEdit={onEdit} onDelete={onDelete} />
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {isLoading &&
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-xl" />)}

        {!isLoading && customers.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">No customers match your search and filters.</p>
        )}

        {!isLoading &&
          customers.map((customer) => (
            <div
              key={customer.id}
              className={cn(
                "flex w-full flex-col gap-2 rounded-xl border border-border bg-card p-4 text-left",
                selectedIds.has(customer.id) && "border-primary/50 bg-muted/40"
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Checkbox
                    checked={selectedIds.has(customer.id)}
                    onCheckedChange={(checked) => onToggleSelect(customer.id, checked === true)}
                    aria-label={`Select ${customer.name}`}
                  />
                  <button type="button" onClick={() => onView(customer)} className="flex items-center gap-2.5 text-left">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
                      {initials(customer.name)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">{customer.company || "No company"}</p>
                    </div>
                  </button>
                </div>
                <Badge variant={customer.status === "active" ? "success" : "outline"} className="capitalize">
                  {customer.status}
                </Badge>
              </div>
              <button type="button" onClick={() => onView(customer)} className="space-y-2 text-left">
                <div className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                  <span className="truncate">{customer.email}</span>
                  <span className="truncate text-right">{customer.phone}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Last contact {formatDate(customer.lastContactDate)}
                </div>
              </button>
            </div>
          ))}
      </div>

      {/* Pagination */}
      <div className="flex flex-col-reverse items-center justify-between gap-3 sm:flex-row">
        <p className="text-xs text-muted-foreground">
          {total === 0
            ? "No results"
            : `Showing ${(page - 1) * pageSize + 1} to ${Math.min(page * pageSize, total)} of ${total} entries`}
        </p>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Rows per page</span>
            <Select value={String(pageSize)} onValueChange={(v) => onPageSizeChange(Number(v))}>
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[10, 25, 50].map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="min-w-[70px] text-center text-xs text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SortIcon({ active, direction }: { active: boolean; direction: SortState["direction"] }) {
  if (!active) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
  return direction === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />;
}

function RowActions({
  customer,
  onView,
  onEdit,
  onDelete,
}: {
  customer: Customer;
  onView: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onView(customer)}>View details</DropdownMenuItem>
        <DropdownMenuItem onClick={() => onEdit(customer)}>
          <Pencil className="h-4 w-4" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => onDelete(customer)}>
          <Trash2 className="h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
