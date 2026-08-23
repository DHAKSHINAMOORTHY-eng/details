"use client";

import * as React from "react";
import { Loader2, Mail, Phone, Trash2 } from "lucide-react";
import { Sheet, SheetBody, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { useDeleteCustomer } from "@/hooks/use-customers";
import { cn, formatDate, initials } from "@/lib/utils";
import type { Customer } from "@/lib/types";

interface CustomerDetailsSheetProps {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (customer: Customer) => void;
}

export function CustomerDetailsSheet({ customer, open, onOpenChange, onEdit }: CustomerDetailsSheetProps) {
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const deleteCustomer = useDeleteCustomer();
  const { toast } = useToast();

  if (!customer) return null;

  async function handleDelete() {
    if (!customer) return;
    try {
      await deleteCustomer.mutateAsync(customer.id);
      toast({ title: "Customer deleted", description: `${customer.name} was removed from your list.` });
      setConfirmDelete(false);
      onOpenChange(false);
    } catch {
      toast({ title: "Couldn't delete customer", description: "Please try again.", variant: "destructive" });
    }
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent>
          <SheetHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                  {initials(customer.name)}
                </div>
                <div>
                  <SheetTitle>{customer.name}</SheetTitle>
                  <p className="text-sm text-muted-foreground">{customer.company || "No company"}</p>
                </div>
              </div>
            </div>
          </SheetHeader>

          <SheetBody className="space-y-6">
            <div className="flex items-center gap-2">
              <Badge variant={customer.status === "active" ? "success" : "outline"} className="capitalize">
                {customer.status}
              </Badge>
              <span className="text-xs text-muted-foreground">
                Customer since {formatDate(customer.createdAt)}
              </span>
            </div>

            <section className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Contact Information
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{customer.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{customer.phone}</span>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Deal Value</h3>
                <p className="mt-1 text-sm font-medium tabular-nums">${customer.dealValue.toLocaleString()}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Account Owner</h3>
                <p className="mt-1 text-sm font-medium">{customer.accountOwner}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Last Contact</h3>
                <p className="mt-1 text-sm font-medium">{formatDate(customer.lastContactDate)}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Created</h3>
                <p className="mt-1 text-sm font-medium">{formatDate(customer.createdAt)}</p>
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Notes & Interactions
              </h3>
              <div className={cn("rounded-lg border border-border bg-muted/30 p-3 text-sm", !customer.notes && "text-muted-foreground italic")}>
                {customer.notes || "No notes yet for this customer."}
              </div>
            </section>
          </SheetBody>

          <SheetFooter>
            <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
            <Button onClick={() => onEdit(customer)}>Edit Customer</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete customer?</DialogTitle>
            <DialogDescription>
              This will permanently remove {customer.name} from your customer list. This action can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)} disabled={deleteCustomer.isPending}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteCustomer.isPending}>
              {deleteCustomer.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
