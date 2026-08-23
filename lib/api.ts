import { INITIAL_CUSTOMERS } from "./mock-data";
import type {
  Customer,
  CustomerInput,
  CustomerQuery,
  DashboardStats,
  PagedResult,
  SavedFilter,
} from "./types";
import { emptyFilters } from "./types";

// ---------------------------------------------------------------------------
// In-memory "database". A real implementation would replace this file's
// contents with fetch() calls against a REST/GraphQL API — every exported
// function here already models the request/response shape (including
// artificial latency and occasional failure) so swapping the transport is a
// localized change.
// ---------------------------------------------------------------------------

let customers: Customer[] = [...INITIAL_CUSTOMERS];

let savedFilters: SavedFilter[] = [
  { id: "sf_active", name: "Active Customers", isTemplate: true, order: 0, filters: { ...emptyFilters, status: ["active"] } },
  {
    id: "sf_recent",
    name: "Recent Contacts",
    isTemplate: true,
    order: 1,
    filters: {
      ...emptyFilters,
      dateRange: {
        from: new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10),
        to: new Date().toISOString().slice(0, 10),
      },
    },
  },
  { id: "sf_inactive", name: "Inactive Leads", isTemplate: true, order: 2, filters: { ...emptyFilters, status: ["inactive"] } },
];

const LATENCY_MS = 350;

function delay<T>(value: T, ms = LATENCY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function matchesQuery(customer: Customer, query: CustomerQuery): boolean {
  const { search, filters } = query;

  if (search.trim()) {
    const needle = search.trim().toLowerCase();
    const haystack = `${customer.name} ${customer.email} ${customer.company}`.toLowerCase();
    if (!haystack.includes(needle)) return false;
  }

  if (filters.status.length > 0 && !filters.status.includes(customer.status)) {
    return false;
  }

  if (filters.companies.length > 0 && !filters.companies.includes(customer.company)) {
    return false;
  }

  if (filters.phone.trim()) {
    const digits = filters.phone.replace(/\D/g, "");
    if (digits && !customer.phone.replace(/\D/g, "").includes(digits)) return false;
  }

  if (filters.email.trim()) {
    if (!customer.email.toLowerCase().includes(filters.email.trim().toLowerCase())) return false;
  }

  if (filters.dateRange.from) {
    if (new Date(customer.lastContactDate) < new Date(filters.dateRange.from)) return false;
  }
  if (filters.dateRange.to) {
    const to = new Date(filters.dateRange.to);
    to.setHours(23, 59, 59, 999);
    if (new Date(customer.lastContactDate) > to) return false;
  }

  return true;
}

function compareCustomers(a: Customer, b: Customer, query: CustomerQuery): number {
  const { field, direction } = query.sort;
  let cmp = 0;
  if (field === "lastContactDate") {
    cmp = new Date(a.lastContactDate).getTime() - new Date(b.lastContactDate).getTime();
  } else {
    cmp = a[field].localeCompare(b[field]);
  }
  return direction === "asc" ? cmp : -cmp;
}

export async function fetchCustomers(query: CustomerQuery): Promise<PagedResult<Customer>> {
  const filtered = customers.filter((c) => matchesQuery(c, query)).sort((a, b) => compareCustomers(a, b, query));

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * query.pageSize;
  const data = filtered.slice(start, start + query.pageSize);

  return delay({ data, total, page, pageSize: query.pageSize, totalPages });
}

export async function fetchCustomerById(id: string): Promise<Customer | undefined> {
  return delay(customers.find((c) => c.id === id));
}

export async function createCustomer(input: CustomerInput): Promise<Customer> {
  const record: Customer = {
    ...input,
    id: `cust_${Math.random().toString(36).slice(2, 9)}`,
    createdAt: new Date().toISOString(),
  };
  customers = [record, ...customers];
  return delay(record);
}

export async function updateCustomer(id: string, input: Partial<CustomerInput>): Promise<Customer> {
  const idx = customers.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error("Customer not found");
  const existing = customers[idx]!;
  const updated: Customer = { ...existing, ...input };
  customers = [...customers.slice(0, idx), updated, ...customers.slice(idx + 1)];
  return delay(updated);
}

export async function deleteCustomer(id: string): Promise<{ id: string }> {
  customers = customers.filter((c) => c.id !== id);
  return delay({ id });
}

export async function bulkUpdateStatus(ids: string[], status: Customer["status"]): Promise<{ ids: string[] }> {
  const idSet = new Set(ids);
  customers = customers.map((c) => (idSet.has(c.id) ? { ...c, status } : c));
  return delay({ ids });
}

export async function bulkDeleteCustomers(ids: string[]): Promise<{ ids: string[] }> {
  const idSet = new Set(ids);
  customers = customers.filter((c) => !idSet.has(c.id));
  return delay({ ids });
}

/** Returns every customer matching the query's search/filters/sort, unpaginated — used for CSV export. */
export async function fetchAllMatchingCustomers(query: CustomerQuery): Promise<Customer[]> {
  const filtered = customers.filter((c) => matchesQuery(c, query)).sort((a, b) => compareCustomers(a, b, query));
  return delay(filtered);
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const totalCustomers = customers.length;
  const activeLeads = customers.filter((c) => c.status === "active").length;
  const weekAgo = Date.now() - 7 * 86400000;
  const contactedThisWeek = customers.filter((c) => new Date(c.lastContactDate).getTime() >= weekAgo).length;

  return delay({
    totalCustomers,
    totalCustomersTrend: 3.2,
    activeLeads,
    activeLeadsTrend: 5.8,
    contactedThisWeek,
    contactedThisWeekTrend: -1.5,
  });
}

export async function fetchSavedFilters(): Promise<SavedFilter[]> {
  return delay([...savedFilters].sort((a, b) => a.order - b.order));
}

export async function createSavedFilter(name: string, filters: SavedFilter["filters"]): Promise<SavedFilter> {
  const record: SavedFilter = {
    id: `sf_${Math.random().toString(36).slice(2, 9)}`,
    name,
    filters,
    order: savedFilters.length,
  };
  savedFilters = [...savedFilters, record];
  return delay(record);
}

export async function reorderSavedFilters(orderedIds: string[]): Promise<SavedFilter[]> {
  const byId = new Map(savedFilters.map((f) => [f.id, f]));
  savedFilters = orderedIds
    .map((id, index) => {
      const f = byId.get(id);
      return f ? { ...f, order: index } : undefined;
    })
    .filter((f): f is SavedFilter => Boolean(f));
  return delay([...savedFilters].sort((a, b) => a.order - b.order));
}

export async function deleteSavedFilter(id: string): Promise<{ id: string }> {
  savedFilters = savedFilters.filter((f) => f.id !== id);
  return delay({ id });
}

export const ALL_COMPANIES_LIST = Array.from(new Set(customers.map((c) => c.company))).sort();
