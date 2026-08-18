import {
  Customer,
  CustomerFilters,
  PaginatedResponse,
  SortDirection,
  SortField,
} from "./types";

function matchesFilters(customer: Customer, filters: CustomerFilters): boolean {
  const search = filters.search.trim().toLowerCase();
  if (search) {
    const haystack = `${customer.name} ${customer.email} ${customer.company}`.toLowerCase();
    if (!haystack.includes(search)) return false;
  }

  if (filters.status.length > 0 && !filters.status.includes(customer.status)) {
    return false;
  }

  if (
    filters.companies.length > 0 &&
    !filters.companies.includes(customer.company)
  ) {
    return false;
  }

  if (
    filters.emailContains.trim() &&
    !customer.email.toLowerCase().includes(filters.emailContains.trim().toLowerCase())
  ) {
    return false;
  }

  if (
    filters.phoneContains.trim() &&
    !customer.phone.replace(/\D/g, "").includes(filters.phoneContains.replace(/\D/g, ""))
  ) {
    return false;
  }

  if (filters.dateFrom) {
    const from = new Date(filters.dateFrom).getTime();
    if (new Date(customer.lastContactDate).getTime() < from) return false;
  }

  if (filters.dateTo) {
    // include the whole "to" day
    const to = new Date(filters.dateTo).getTime() + 24 * 60 * 60 * 1000 - 1;
    if (new Date(customer.lastContactDate).getTime() > to) return false;
  }

  return true;
}

function compareCustomers(
  a: Customer,
  b: Customer,
  field: SortField,
  direction: SortDirection
): number {
  let result = 0;
  if (field === "lastContactDate") {
    result = new Date(a.lastContactDate).getTime() - new Date(b.lastContactDate).getTime();
  } else if (field === "order") {
    result = a.order - b.order;
  } else {
    result = a[field].localeCompare(b[field]);
  }
  return direction === "asc" ? result : -result;
}

export function queryCustomers(
  all: Customer[],
  {
    page,
    pageSize,
    sortField,
    sortDirection,
    filters,
  }: {
    page: number;
    pageSize: number;
    sortField: SortField;
    sortDirection: SortDirection;
    filters: CustomerFilters;
  }
): PaginatedResponse<Customer> {
  const filtered = all.filter((c) => matchesFilters(c, filters));
  const sorted = [...filtered].sort((a, b) =>
    compareCustomers(a, b, sortField, sortDirection)
  );

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const data = sorted.slice(start, start + pageSize);

  return { data, total, page: safePage, pageSize, totalPages };
}

export function sortByManualOrder(customers: Customer[]): Customer[] {
  return [...customers].sort((a, b) => a.order - b.order);
}
