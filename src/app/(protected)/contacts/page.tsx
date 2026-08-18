"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Header } from "@/components/layout/header";
import { SearchBar } from "@/components/customers/search-bar";
import { CustomerTable } from "@/components/customers/customer-table";
import { PaginationControls } from "@/components/customers/pagination-controls";
import { CustomerFormDialog } from "@/components/customers/customer-form-dialog";
import { CustomerDetailDrawer } from "@/components/customers/customer-detail-drawer";
import { DeleteCustomerDialog } from "@/components/customers/delete-customer-dialog";
import { Button } from "@/components/ui/button";
import { useCustomers } from "@/hooks/use-customers";
import { useDebounce } from "@/hooks/use-debounce";
import {
  Customer,
  CustomerFilters,
  EMPTY_FILTERS,
  SortDirection,
  SortField,
} from "@/lib/types";

/**
 * A deliberately lighter alternative to the Dashboard's full customer
 * management view: search + sort + pagination + view/edit/delete, but no
 * advanced filters panel, saved filters, drag-reorder, or CSV export. Those
 * "power user" tools live on the Dashboard; this is the quick rolodex view.
 */
export default function ContactsPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [searchInput, setSearchInput] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);

  const debouncedSearch = useDebounce(searchInput, 300);
  const filters: CustomerFilters = { ...EMPTY_FILTERS, search: debouncedSearch };

  const { data, isLoading } = useCustomers({
    page,
    pageSize,
    sortField,
    sortDirection,
    filters,
  });

  function handleSearchChange(value: string) {
    setSearchInput(value);
    setPage(1);
  }

  function handleSortChange(field: SortField, direction: SortDirection) {
    setSortField(field);
    setSortDirection(direction);
    setPage(1);
  }

  function handleView(customer: Customer) {
    setViewingCustomer(customer);
    setDetailOpen(true);
  }

  function handleEdit(customer: Customer) {
    setEditingCustomer(customer);
    setDetailOpen(false);
    setFormOpen(true);
  }

  function handleAddNew() {
    setEditingCustomer(null);
    setFormOpen(true);
  }

  function handleDelete(customer: Customer) {
    setDeletingCustomer(customer);
    setDetailOpen(false);
  }

  return (
    <>
      <Header title="Contacts" />

      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchBar value={searchInput} onChange={handleSearchChange} />
            <Button onClick={handleAddNew}>
              <Plus className="h-4 w-4" />
              Add Contact
            </Button>
          </div>

          <CustomerTable
            customers={data?.data ?? []}
            isLoading={isLoading}
            sortField={sortField}
            sortDirection={sortDirection}
            onSortChange={handleSortChange}
            reorderMode={false}
            onToggleReorderMode={() => {}}
            onReorder={() => {}}
            showReorderToggle={false}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />

          {data && (
            <PaginationControls
              page={data.page}
              totalPages={data.totalPages}
              pageSize={data.pageSize}
              total={data.total}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          )}
        </div>
      </main>

      <CustomerFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        customer={editingCustomer}
      />

      <CustomerDetailDrawer
        customer={viewingCustomer}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <DeleteCustomerDialog
        customer={deletingCustomer}
        open={!!deletingCustomer}
        onOpenChange={(open) => !open && setDeletingCustomer(null)}
      />
    </>
  );
}
