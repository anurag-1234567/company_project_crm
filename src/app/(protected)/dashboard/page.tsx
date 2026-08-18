"use client";

import { useState } from "react";
import { Download, Filter, Plus } from "lucide-react";
import { Header } from "@/components/layout/header";
import { StatsCards } from "@/components/customers/stats-cards";
import { SearchBar } from "@/components/customers/search-bar";
import { CustomerTable } from "@/components/customers/customer-table";
import { PaginationControls } from "@/components/customers/pagination-controls";
import { CustomerFormDialog } from "@/components/customers/customer-form-dialog";
import { CustomerDetailDrawer } from "@/components/customers/customer-detail-drawer";
import { DeleteCustomerDialog } from "@/components/customers/delete-customer-dialog";
import { FiltersPanel, countActiveFilters } from "@/components/filters/filters-panel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCustomers } from "@/hooks/use-customers";
import { useReorderCustomers } from "@/hooks/use-customer-mutations";
import { useDebounce } from "@/hooks/use-debounce";
import {
  Customer,
  CustomerFilters,
  EMPTY_FILTERS,
  SortDirection,
  SortField,
} from "@/lib/types";
import { downloadCsv, toCsv } from "@/lib/utils";
import { toast } from "sonner";

const CSV_HEADERS = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "company", label: "Company" },
  { key: "status", label: "Status" },
  { key: "lastContactDate", label: "Last Contact Date" },
];

export default function DashboardPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState<CustomerFilters>(EMPTY_FILTERS);
  const [reorderMode, setReorderMode] = useState(false);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);

  const debouncedSearch = useDebounce(searchInput, 300);
  const effectiveFilters: CustomerFilters = { ...filters, search: debouncedSearch };

  const { data, isLoading } = useCustomers({
    page,
    pageSize,
    sortField: reorderMode ? "order" : sortField,
    sortDirection: reorderMode ? "asc" : sortDirection,
    filters: effectiveFilters,
  });

  const reorderCustomers = useReorderCustomers();

  function handleSearchChange(value: string) {
    setSearchInput(value);
    setPage(1);
  }

  function handleFiltersChange(next: CustomerFilters) {
    setFilters(next);
    setPage(1);
  }

  function handleSortChange(field: SortField, direction: SortDirection) {
    setSortField(field);
    setSortDirection(direction);
    setPage(1);
  }

  function handleToggleReorderMode() {
    if (!reorderMode && countActiveFilters(effectiveFilters) > 0) {
      toast.info("Clear filters to enable manual reordering across the full list.");
    }
    setReorderMode((v) => !v);
  }

  function handleReorder(orderedIds: string[]) {
    // Assign fresh order values based on this page's new sequence, offset by
    // the page start so ordering stays consistent across pages.
    const offset = (page - 1) * pageSize;
    const updates = orderedIds.map((id, index) => ({ id, order: offset + index }));
    reorderCustomers.mutate(updates);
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

  function handleExportCsv() {
    if (!data || data.data.length === 0) {
      toast.error("Nothing to export on this page.");
      return;
    }
    const rows = data.data.map((c) => ({
      name: c.name,
      email: c.email,
      phone: c.phone,
      company: c.company,
      status: c.status,
      lastContactDate: c.lastContactDate,
    }));
    const csv = toCsv(rows, CSV_HEADERS);
    downloadCsv(`customers-page-${page}.csv`, csv);
    toast.success("CSV downloaded");
  }

  const activeFilterCount = countActiveFilters(effectiveFilters);

  return (
    <>
      <Header title="Dashboard" />

      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <StatsCards />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchBar value={searchInput} onChange={handleSearchChange} />
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleExportCsv}>
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button variant="outline" onClick={() => setFiltersOpen(true)}>
                <Filter className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <Badge className="tabular ml-1 h-5 px-1.5">{activeFilterCount}</Badge>
                )}
              </Button>
              <Button onClick={handleAddNew}>
                <Plus className="h-4 w-4" />
                Add Customer
              </Button>
            </div>
          </div>

          <CustomerTable
            customers={data?.data ?? []}
            isLoading={isLoading}
            sortField={sortField}
            sortDirection={sortDirection}
            onSortChange={handleSortChange}
            reorderMode={reorderMode}
            onToggleReorderMode={handleToggleReorderMode}
            onReorder={handleReorder}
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

      <FiltersPanel
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        filters={filters}
        onChange={handleFiltersChange}
        activeFilterCount={activeFilterCount}
      />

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
