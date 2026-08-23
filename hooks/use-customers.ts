import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  bulkDeleteCustomers,
  bulkUpdateStatus,
  createCustomer,
  createSavedFilter,
  deleteCustomer,
  deleteSavedFilter,
  fetchCustomers,
  fetchDashboardStats,
  fetchSavedFilters,
  reorderSavedFilters,
  updateCustomer,
} from "@/lib/api";
import type { Customer, CustomerInput, CustomerQuery, CustomerStatus, SavedFilter } from "@/lib/types";

export const customerKeys = {
  all: ["customers"] as const,
  list: (query: CustomerQuery) => [...customerKeys.all, "list", query] as const,
  stats: () => [...customerKeys.all, "stats"] as const,
  savedFilters: () => ["saved-filters"] as const,
};

export function useCustomersQuery(query: CustomerQuery) {
  return useQuery({
    queryKey: customerKeys.list(query),
    queryFn: () => fetchCustomers(query),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: customerKeys.stats(),
    queryFn: fetchDashboardStats,
    staleTime: 60_000,
  });
}

export function useSavedFilters() {
  return useQuery({
    queryKey: customerKeys.savedFilters(),
    queryFn: fetchSavedFilters,
    staleTime: 60_000,
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CustomerInput) => createCustomer(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
    },
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CustomerInput> }) => updateCustomer(id, input),
    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey: customerKeys.all });
      const previous = queryClient.getQueriesData<{ data: Customer[] }>({ queryKey: customerKeys.all });
      queryClient.setQueriesData<{ data: Customer[] } | undefined>({ queryKey: customerKeys.all }, (old) => {
        if (!old) return old;
        return { ...old, data: old.data.map((c) => (c.id === id ? { ...c, ...input } : c)) };
      });
      return { previous };
    },
    onError: (_err, _vars, context) => {
      context?.previous.forEach(([key, value]) => {
        queryClient.setQueryData(key, value);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCustomer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
    },
  });
}

export function useBulkUpdateStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: CustomerStatus }) => bulkUpdateStatus(ids, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
    },
  });
}

export function useBulkDeleteCustomers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => bulkDeleteCustomers(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
    },
  });
}

export function useCreateSavedFilter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, filters }: { name: string; filters: SavedFilter["filters"] }) =>
      createSavedFilter(name, filters),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.savedFilters() });
    },
  });
}

export function useReorderSavedFilters() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderedIds: string[]) => reorderSavedFilters(orderedIds),
    onMutate: async (orderedIds) => {
      await queryClient.cancelQueries({ queryKey: customerKeys.savedFilters() });
      const previous = queryClient.getQueryData<SavedFilter[]>(customerKeys.savedFilters());
      if (previous) {
        const byId = new Map(previous.map((f) => [f.id, f]));
        const reordered = orderedIds
          .map((id, index) => {
            const f = byId.get(id);
            return f ? { ...f, order: index } : undefined;
          })
          .filter((f): f is SavedFilter => Boolean(f));
        queryClient.setQueryData(customerKeys.savedFilters(), reordered);
      }
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(customerKeys.savedFilters(), context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.savedFilters() });
    },
  });
}

export function useDeleteSavedFilter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteSavedFilter(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.savedFilters() });
    },
  });
}
