import {
  Customer,
  CustomerFilters,
  CustomerInput,
  CustomerQueryParams,
  PaginatedResponse,
  SavedFilter,
} from "./types";

export class ApiError extends Error {
  issues?: Record<string, string[]>;
  status: number;

  constructor(message: string, status: number, issues?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.issues = issues;
  }
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.error ?? "Something went wrong", res.status, body.issues);
  }
  return res.json();
}

function buildQueryString(params: CustomerQueryParams): string {
  const search = new URLSearchParams();
  search.set("page", String(params.page));
  search.set("pageSize", String(params.pageSize));
  search.set("sortField", params.sortField);
  search.set("sortDirection", params.sortDirection);

  const f: CustomerFilters = params.filters;
  if (f.search) search.set("search", f.search);
  if (f.status.length) search.set("status", f.status.join(","));
  if (f.companies.length) search.set("companies", f.companies.join(","));
  if (f.emailContains) search.set("emailContains", f.emailContains);
  if (f.phoneContains) search.set("phoneContains", f.phoneContains);
  if (f.dateFrom) search.set("dateFrom", f.dateFrom);
  if (f.dateTo) search.set("dateTo", f.dateTo);

  return search.toString();
}

export interface CustomerStats {
  total: number;
  active: number;
  inactive: number;
  contactedThisWeek: number;
}

export const api = {
  customers: {
    stats: (): Promise<CustomerStats> =>
      fetch("/api/customers/stats").then((r) => handle(r)),

    list: (params: CustomerQueryParams): Promise<PaginatedResponse<Customer>> =>
      fetch(`/api/customers?${buildQueryString(params)}`).then((r) => handle(r)),

    create: (input: CustomerInput): Promise<Customer> =>
      fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }).then((r) => handle(r)),

    update: (id: string, input: Partial<CustomerInput>): Promise<Customer> =>
      fetch(`/api/customers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }).then((r) => handle(r)),

    remove: (id: string): Promise<Customer> =>
      fetch(`/api/customers/${id}`, { method: "DELETE" }).then((r) => handle(r)),

    reorder: (updates: { id: string; order: number }[]): Promise<{ success: true }> =>
      fetch("/api/customers/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      }).then((r) => handle(r)),
  },
  filters: {
    list: (): Promise<SavedFilter[]> =>
      fetch("/api/filters").then((r) => handle(r)),

    create: (name: string, filters: CustomerFilters): Promise<SavedFilter> =>
      fetch("/api/filters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, filters }),
      }).then((r) => handle(r)),

    remove: (id: string): Promise<{ success: true }> =>
      fetch(`/api/filters/${id}`, { method: "DELETE" }).then((r) => handle(r)),

    reorder: (updates: { id: string; order: number }[]): Promise<{ success: true }> =>
      fetch("/api/filters/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      }).then((r) => handle(r)),
  },
};
