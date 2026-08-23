"use client";

import * as React from "react";
import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SavedFilter } from "@/lib/types";

interface SavedFiltersListProps {
  filters: SavedFilter[];
  onApply: (filter: SavedFilter) => void;
  onReorder: (orderedIds: string[]) => void;
  onDelete: (id: string) => void;
}

export function SavedFiltersList({ filters, onApply, onReorder, onDelete }: SavedFiltersListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = filters.findIndex((f) => f.id === active.id);
    const newIndex = filters.findIndex((f) => f.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(filters, oldIndex, newIndex);
    onReorder(reordered.map((f) => f.id));
  }

  if (filters.length === 0) {
    return <p className="text-xs text-muted-foreground">No saved filters yet.</p>;
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={filters.map((f) => f.id)} strategy={verticalListSortingStrategy}>
        <ul className="space-y-1">
          {filters.map((filter) => (
            <SortableFilterRow key={filter.id} filter={filter} onApply={onApply} onDelete={onDelete} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function SortableFilterRow({
  filter,
  onApply,
  onDelete,
}: {
  filter: SavedFilter;
  onApply: (filter: SavedFilter) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: filter.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-1.5 rounded-md px-1.5 py-1 hover:bg-accent",
        isDragging && "opacity-60"
      )}
    >
      <button
        type="button"
        className="cursor-grab touch-none text-muted-foreground/60 hover:text-muted-foreground active:cursor-grabbing"
        aria-label={`Reorder ${filter.name}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onApply(filter)}
        className="flex flex-1 items-center gap-1.5 truncate text-left text-sm"
      >
        {filter.isTemplate && <Star className="h-3 w-3 shrink-0 text-warning" />}
        <span className="truncate">{filter.name}</span>
      </button>
      {!filter.isTemplate && (
        <button
          type="button"
          onClick={() => onDelete(filter.id)}
          className="text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
          aria-label={`Delete ${filter.name}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </li>
  );
}
