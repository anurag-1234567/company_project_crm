"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SavedFilter, CustomerFilters } from "@/lib/types";
import { SavedFilterItem } from "./saved-filter-item";
import {
  useDeleteSavedFilter,
  useReorderSavedFilters,
} from "@/hooks/use-saved-filters";

interface SavedFiltersListProps {
  savedFilters: SavedFilter[];
  onApply: (filters: CustomerFilters) => void;
}

export function SavedFiltersList({ savedFilters, onApply }: SavedFiltersListProps) {
  const [items, setItems] = useState(savedFilters);
  const reorderMutation = useReorderSavedFilters();
  const deleteMutation = useDeleteSavedFilter();

  useEffect(() => setItems(savedFilters), [savedFilters]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((f) => f.id === active.id);
    const newIndex = items.findIndex((f) => f.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered); // optimistic UI update
    reorderMutation.mutate(
      reordered.map((f, index) => ({ id: f.id, order: index }))
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((f) => f.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-1.5">
          {items.map((filter) => (
            <SavedFilterItem
              key={filter.id}
              filter={filter}
              onApply={() => onApply(filter.filters)}
              onDelete={
                filter.isPreset
                  ? undefined
                  : () => deleteMutation.mutate(filter.id)
              }
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
