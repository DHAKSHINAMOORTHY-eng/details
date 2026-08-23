export type CustomerStatus = "active" | "inactive";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
  lastContactDate: string; // ISO date
  createdAt: string; // ISO date
  dealValue: number;
  accountOwner: string;
  notes: string;
}

export type CustomerInput = Omit<Customer, "id" | "createdAt">;

export type SortField = "name" | "email" | "company" | "lastContactDate";
export type SortDirection = "asc" | "desc";

export interface SortState {
  field: SortField;
  direction: SortDirection;
}

export interface DateRange {
  from: string | null;
  to: string | null;
}

export interface CustomerFilters {
  status: CustomerStatus[];
  companies: string[];
  dateRange: DateRange;
  phone: string;
  email: string;
}

export const emptyFilters: CustomerFilters = {
  status: [],
  companies: [],
  dateRange: { from: null, to: null },
  phone: "",
  email: "",
};

export function isFiltersEmpty(f: CustomerFilters): boolean {
  return (
    f.status.length === 0 &&
    f.companies.length === 0 &&
    !f.dateRange.from &&
    !f.dateRange.to &&
    f.phone.trim() === "" &&
    f.email.trim() === ""
  );
}

export function activeFilterCount(f: CustomerFilters): number {
  let count = 0;
  if (f.status.length > 0) count += 1;
  if (f.companies.length > 0) count += 1;
  if (f.dateRange.from || f.dateRange.to) count += 1;
  if (f.phone.trim()) count += 1;
  if (f.email.trim()) count += 1;
  return count;
}

export interface SavedFilter {
  id: string;
  name: string;
  filters: CustomerFilters;
  isTemplate?: boolean;
  order: number;
}

export interface CustomerQuery {
  search: string;
  filters: CustomerFilters;
  sort: SortState;
  page: number;
  pageSize: number;
}

export interface PagedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface DashboardStats {
  totalCustomers: number;
  totalCustomersTrend: number; // percent
  activeLeads: number;
  activeLeadsTrend: number;
  contactedThisWeek: number;
  contactedThisWeekTrend: number;
}
