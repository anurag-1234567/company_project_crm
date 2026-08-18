"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Move, Users } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerRow } from "./customer-row";
import { Customer, SortDirection, SortField } from "@/lib/types";

interface Column {
  field: SortField;
  label: string;
  sortable: boolean;
  className?: string;
}

const COLUMNS: Column[] = [
  { field: "name", label: "Name", sortable: true },
  { field: "order", label: "Phone", sortable: false, className: "hidden md:table-cell" },
  { field: "order", label: "Company", sortable: false, className: "hidden lg:table-cell" },
  { field: "order", label: "Status", sortable: false },
  { field: "lastContactDate", label: "Last Contact", sortable: true, className: "hidden sm:table-cell" },
];

interface CustomerTableProps {
  customers: Customer[];
  isLoading: boolean;
  sortField: SortField;
  sortDirection: SortDirection;
  onSortChange: (field: SortField, direction: SortDirection) => void;
  reorderMode: boolean;
  onToggleReorderMode: () => void;
  onReorder: (orderedIds: string[]) => void;
  onView: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  /** Hides the drag-to-reorder toggle -- used by the lighter Contacts view. */
  showReorderToggle?: boolean;
  /** Hides the edit/delete actions column -- used by the lighter Contacts view. */
  showActions?: boolean;
}

export function CustomerTable({
  customers,
  isLoading,
  sortField,
  sortDirection,
  onSortChange,
  reorderMode,
  onToggleReorderMode,
  onReorder,
  onView,
  onEdit,
  onDelete,
  showReorderToggle = true,
  showActions = true,
}: CustomerTableProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // Reorder mode is only ever active if this table allows it at all.
  const effectiveReorderMode = showReorderToggle && reorderMode;
  const columnCount = COLUMNS.length + (effectiveReorderMode ? 1 : 0) + (showActions ? 1 : 0);

  function handleSortClick(field: SortField) {
    if (field === sortField) {
      onSortChange(field, sortDirection === "asc" ? "desc" : "asc");
    } else {
      onSortChange(field, "asc");
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = customers.findIndex((c) => c.id === active.id);
    const newIndex = customers.findIndex((c) => c.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(customers, oldIndex, newIndex);
    onReorder(reordered.map((c) => c.id));
  }

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <p className="text-xs text-muted-foreground">
          {effectiveReorderMode
            ? "Drag rows by the handle to set a custom order."
            : "Click a column header to sort."}
        </p>
        {showReorderToggle && (
          <Button
            variant={effectiveReorderMode ? "secondary" : "ghost"}
            size="sm"
            onClick={onToggleReorderMode}
          >
            <Move className="h-3.5 w-3.5" />
            {effectiveReorderMode ? "Done reordering" : "Reorder"}
          </Button>
        )}
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            {effectiveReorderMode && <TableHead className="w-8" />}
            {COLUMNS.map((col, i) => (
              <TableHead key={`${col.label}-${i}`} className={col.className}>
                {col.sortable && !effectiveReorderMode ? (
                  <button
                    onClick={() => handleSortClick(col.field)}
                    className="flex items-center gap-1 hover:text-foreground focus-ring rounded-sm"
                  >
                    {col.label}
                    {sortField === col.field ? (
                      sortDirection === "asc" ? (
                        <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowDown className="h-3 w-3" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 opacity-40" />
                    )}
                  </button>
                ) : (
                  col.label
                )}
              </TableHead>
            ))}
            {showActions && <TableHead className="text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell colSpan={columnCount}>
                  <Skeleton className="h-8 w-full" />
                </TableCell>
              </TableRow>
            ))
          ) : customers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columnCount} className="py-12 text-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Users className="h-8 w-8 opacity-40" />
                  <p className="font-medium text-foreground">No customers found</p>
                  <p className="text-sm">
                    Try adjusting your search or filters, or add a new customer.
                  </p>
                </div>
              </TableCell>
            </TableRow>
          ) : effectiveReorderMode ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={customers.map((c) => c.id)}
                strategy={verticalListSortingStrategy}
              >
                {customers.map((customer) => (
                  <CustomerRow
                    key={customer.id}
                    customer={customer}
                    reorderMode
                    showActions={showActions}
                    onView={onView}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </SortableContext>
            </DndContext>
          ) : (
            customers.map((customer) => (
              <CustomerRow
                key={customer.id}
                customer={customer}
                reorderMode={false}
                showActions={showActions}
                onView={onView}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
