"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CustomerAvatar, StatusBadge } from "./customer-badges";
import { Customer } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Mail, Phone, Building2, Pencil, Trash2 } from "lucide-react";

interface CustomerDetailDrawerProps {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

export function CustomerDetailDrawer({
  customer,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: CustomerDetailDrawerProps) {
  if (!customer) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <div className="flex items-center gap-3">
            <CustomerAvatar name={customer.name} className="h-12 w-12 text-base" />
            <div>
              <SheetTitle>{customer.name}</SheetTitle>
              <SheetDescription>{customer.company || "No company on file"}</SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <Separator />

        <div className="flex-1 space-y-5 overflow-y-auto py-1">
          <div>
            <StatusBadge status={customer.status} />
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="break-all">{customer.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span>{customer.phone}</span>
            </div>
            <div className="flex items-center gap-3">
              <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span>{customer.company || "—"}</span>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-muted-foreground">Last Contact</div>
              <div className="tabular mt-0.5">{formatDate(customer.lastContactDate)}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Customer Since</div>
              <div className="tabular mt-0.5">{formatDate(customer.createdAt)}</div>
            </div>
          </div>

          <Separator />

          <div>
            <div className="mb-1.5 text-xs text-muted-foreground">Notes</div>
            <p className="whitespace-pre-wrap text-sm">
              {customer.notes || "No notes yet."}
            </p>
          </div>
        </div>

        <SheetFooter className="border-t border-border pt-4">
          <Button
            variant="outline"
            className="text-destructive hover:text-destructive"
            onClick={() => onDelete(customer)}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
          <Button onClick={() => onEdit(customer)}>
            <Pencil className="h-3.5 w-3.5" />
            Edit Customer
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
