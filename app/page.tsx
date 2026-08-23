"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { AppShell } from "@/components/dashboard/app-shell";
import { OverviewCards } from "@/components/dashboard/overview-cards";
import { CustomersToolbar } from "@/components/customers/customers-toolbar";
import { CustomerTable } from "@/components/customers/customer-table";
import { CustomerFormDialog } from "@/components/customers/customer-form-dialog";
import { CustomerDetailsSheet } from "@/components/customers/customer-details-sheet";
import { BulkActionsBar } from "@/components/customers/bulk-actions-bar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import {
  useBulkDeleteCustomers,
  useBulkUpdateStatus,
  useCustomersQuery,
  useDeleteCustomer,
} from "@/hooks/use-customers";
import { useDebounce } from "@/hooks/use-debounce";
import { fetchAllMatchingCustomers } from "@/lib/api";
import { downloadCustomersCsv } from "@/lib/csv-export";
import { ALL_COMPANIES } from "@/lib/mock-data";
import { emptyFilters, type Customer, type CustomerFilters, type SortState } from "@/lib/types";

export default function DashboardPage() {
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebounce(search, 300);

  const [filters, setFilters] = React.useState<CustomerFilters>(emptyFilters);
  const [sort, setSort] = React.useState<SortState>({ field: "lastContactDate", direction: "desc" });
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingCustomer, setEditingCustomer] = React.useState<Customer | null>(null);

  const [detailsCustomer, setDetailsCustomer] = React.useState<Customer | null>(null);
  const [detailsOpen, setDetailsOpen] = React.useState(false);

  const [pendingDelete, setPendingDelete] = React.useState<Customer | null>(null);
  const deleteCustomer = useDeleteCustomer();
  const { toast } = useToast();

  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [bulkDeleteOpen, setBulkDeleteOpen] = React.useState(false);
  const [isExporting, setIsExporting] = React.useState(false);
  const bulkUpdateStatus = useBulkUpdateStatus();
  const bulkDeleteCustomers = useBulkDeleteCustomers();

  // Reset to page 1 whenever the effective query changes.
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filters, sort, pageSize]);

  // Cmd+K / Ctrl+K opens the filters panel from anywhere on the page.
  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setFiltersOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const query = React.useMemo(
    () => ({ search: debouncedSearch, filters, sort, page, pageSize }),
    [debouncedSearch, filters, sort, page, pageSize]
  );

  const { data: result, isLoading, isFetching } = useCustomersQuery(query);

  function toggleSelect(id: string, checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleSelectAllOnPage(ids: string[], checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
      return next;
    });
  }

  async function handleBulkSetStatus(status: "active" | "inactive") {
    const ids = Array.from(selectedIds);
    try {
      await bulkUpdateStatus.mutateAsync({ ids, status });
      toast({ title: "Customers updated", description: `${ids.length} customer${ids.length > 1 ? "s" : ""} set to ${status}.` });
      setSelectedIds(new Set());
    } catch {
      toast({ title: "Couldn't update customers", description: "Please try again.", variant: "destructive" });
    }
  }

  async function confirmBulkDelete() {
    const ids = Array.from(selectedIds);
    try {
      await bulkDeleteCustomers.mutateAsync(ids);
      toast({ title: "Customers deleted", description: `${ids.length} customer${ids.length > 1 ? "s" : ""} removed.` });
      setSelectedIds(new Set());
      setBulkDeleteOpen(false);
    } catch {
      toast({ title: "Couldn't delete customers", description: "Please try again.", variant: "destructive" });
    }
  }

  async function handleExportCsv() {
    setIsExporting(true);
    try {
      const all = await fetchAllMatchingCustomers(query);
      downloadCustomersCsv(all, `customers-${new Date().toISOString().slice(0, 10)}.csv`);
      toast({ title: "Export ready", description: `Exported ${all.length} customer${all.length === 1 ? "" : "s"} to CSV.` });
    } catch {
      toast({ title: "Couldn't export customers", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  }

  function openAddCustomer() {
    setEditingCustomer(null);
    setFormOpen(true);
  }

  function openEditCustomer(customer: Customer) {
    setDetailsOpen(false);
    setEditingCustomer(customer);
    setFormOpen(true);
  }

  function openDetails(customer: Customer) {
    setDetailsCustomer(customer);
    setDetailsOpen(true);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await deleteCustomer.mutateAsync(pendingDelete.id);
      toast({ title: "Customer deleted", description: `${pendingDelete.name} was removed from your list.` });
      setPendingDelete(null);
    } catch {
      toast({ title: "Couldn't delete customer", description: "Please try again.", variant: "destructive" });
    }
  }

  return (
    <AppShell>
      <div className="space-y-6 p-4 sm:p-6">
        <OverviewCards />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight">Customers</h2>
          </div>

          <CustomersToolbar
            search={search}
            onSearchChange={setSearch}
            filters={filters}
            onFiltersChange={setFilters}
            companies={ALL_COMPANIES}
            onAddCustomer={openAddCustomer}
            filtersOpen={filtersOpen}
            onFiltersOpenChange={setFiltersOpen}
            onExportCsv={handleExportCsv}
            isExporting={isExporting}
          />

          <BulkActionsBar
            selectedCount={selectedIds.size}
            onClearSelection={() => setSelectedIds(new Set())}
            onSetActive={() => handleBulkSetStatus("active")}
            onSetInactive={() => handleBulkSetStatus("inactive")}
            onDelete={() => setBulkDeleteOpen(true)}
            isBusy={bulkUpdateStatus.isPending || bulkDeleteCustomers.isPending}
          />

          <CustomerTable
            result={result}
            isLoading={isLoading}
            isFetching={isFetching}
            sort={sort}
            onSortChange={setSort}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            onView={openDetails}
            onEdit={openEditCustomer}
            onDelete={setPendingDelete}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onToggleSelectAllOnPage={toggleSelectAllOnPage}
          />
        </div>
      </div>

      <CustomerFormDialog open={formOpen} onOpenChange={setFormOpen} customer={editingCustomer} />

      <CustomerDetailsSheet
        customer={detailsCustomer}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onEdit={openEditCustomer}
      />

      <Dialog open={Boolean(pendingDelete)} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete customer?</DialogTitle>
            <DialogDescription>
              This will permanently remove {pendingDelete?.name} from your customer list. This action can&apos;t be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDelete(null)} disabled={deleteCustomer.isPending}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleteCustomer.isPending}>
              {deleteCustomer.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkDeleteOpen} onOpenChange={(open) => !bulkDeleteCustomers.isPending && setBulkDeleteOpen(open)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete {selectedIds.size} customers?</DialogTitle>
            <DialogDescription>
              This will permanently remove the selected customers from your list. This action can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkDeleteOpen(false)} disabled={bulkDeleteCustomers.isPending}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmBulkDelete} disabled={bulkDeleteCustomers.isPending}>
              {bulkDeleteCustomers.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
