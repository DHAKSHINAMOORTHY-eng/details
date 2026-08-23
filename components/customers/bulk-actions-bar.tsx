"use client";

import { CheckCircle2, Loader2, Trash2, X, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BulkActionsBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onSetActive: () => void;
  onSetInactive: () => void;
  onDelete: () => void;
  isBusy?: boolean;
}

export function BulkActionsBar({
  selectedCount,
  onClearSelection,
  onSetActive,
  onSetInactive,
  onDelete,
  isBusy,
}: BulkActionsBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 text-sm font-medium">
        <span>
          {selectedCount} customer{selectedCount > 1 ? "s" : ""} selected
        </span>
        <button
          type="button"
          onClick={onClearSelection}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Clear selection"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={onSetActive} disabled={isBusy}>
          <CheckCircle2 className="h-4 w-4" />
          Set Active
        </Button>
        <Button variant="outline" size="sm" onClick={onSetInactive} disabled={isBusy}>
          <XCircle className="h-4 w-4" />
          Set Inactive
        </Button>
        <Button variant="destructive" size="sm" onClick={onDelete} disabled={isBusy}>
          {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          Delete
        </Button>
      </div>
    </div>
  );
}
