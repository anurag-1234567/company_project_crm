export type CustomerStatus = "active" | "inactive";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
  lastContactDate: string; // ISO date string
  notes: string;
  createdAt: string; // ISO date string
  /** Manual sort position, used by the drag-and-drop reorder feature. */
  order: number;
}

export type CustomerInput = Omit<Customer, "id" | "createdAt" | "order">;

export type SortField = "name" | "email" | "lastContactDate" | "order";
export type SortDirection = "asc" | "desc";

export interface CustomerFilters {
  search: string;
  status: CustomerStatus[];
  companies: string[];
  emailContains: string;
  phoneContains: string;
  dateFrom: string | null;
  dateTo: string | null;
}

export const EMPTY_FILTERS: CustomerFilters = {
  search: "",
  status: [],
  companies: [],
  emailContains: "",
  phoneContains: "",
  dateFrom: null,
  dateTo: null,
};

export interface SavedFilter {
  id: string;
  name: string;
  filters: CustomerFilters;
  order: number;
  isPreset?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CustomerQueryParams {
  page: number;
  pageSize: number;
  sortField: SortField;
  sortDirection: SortDirection;
  filters: CustomerFilters;
}
