"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X } from "lucide-react";
import { SavedFilter } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface SavedFilterItemProps {
  filter: SavedFilter;
  onApply: () => void;
  onDelete?: () => void;
}

export function SavedFilterItem({ filter, onApply, onDelete }: SavedFilterItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: filter.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1.5",
        isDragging && "relative z-10 shadow-lg"
      )}
    >
      <button
        className="cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder ${filter.name}`}
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={onApply}
        className="flex-1 truncate text-left text-sm hover:text-primary focus-ring rounded-sm"
      >
        {filter.name}
        {filter.isPreset && (
          <span className="ml-1.5 text-xs text-muted-foreground">(preset)</span>
        )}
      </button>
      {!filter.isPreset && onDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={onDelete}
          aria-label={`Delete ${filter.name}`}
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
}
