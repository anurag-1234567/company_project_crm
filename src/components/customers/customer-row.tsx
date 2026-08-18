"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { CustomerAvatar, StatusBadge } from "./customer-badges";
import { Customer } from "@/lib/types";
import { formatDate, cn } from "@/lib/utils";

interface CustomerRowProps {
  customer: Customer;
  reorderMode: boolean;
  /** Hides the edit/delete column entirely -- used by the lighter Contacts view. */
  showActions?: boolean;
  onView: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

export function CustomerRow({
  customer,
  reorderMode,
  showActions = true,
  onView,
  onEdit,
  onDelete,
}: CustomerRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: customer.id, disabled: !reorderMode });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      className={cn(isDragging && "relative z-10 bg-muted shadow-lg")}
    >
      {reorderMode && (
        <TableCell className="w-8 cursor-grab active:cursor-grabbing" {...attributes} {...listeners}>
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </TableCell>
      )}
      <TableCell>
        <button
          className="flex items-center gap-2.5 text-left focus-ring rounded-sm"
          onClick={() => onView(customer)}
        >
          <CustomerAvatar name={customer.name} />
          <div className="min-w-0">
            <div className="truncate font-medium">{customer.name}</div>
            <div className="truncate text-xs text-muted-foreground">
              {customer.email}
            </div>
          </div>
        </button>
      </TableCell>
      <TableCell className="hidden text-muted-foreground md:table-cell">
        {customer.phone}
      </TableCell>
      <TableCell className="hidden lg:table-cell">{customer.company}</TableCell>
      <TableCell>
        <StatusBadge status={customer.status} />
      </TableCell>
      <TableCell className="tabular hidden text-muted-foreground sm:table-cell">
        {formatDate(customer.lastContactDate)}
      </TableCell>
      {showActions && (
        <TableCell className="text-right">
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onEdit(customer)}
              aria-label={`Edit ${customer.name}`}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(customer)}
              aria-label={`Delete ${customer.name}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </TableCell>
      )}
    </TableRow>
  );
}
