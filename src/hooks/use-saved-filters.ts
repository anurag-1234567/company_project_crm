import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api-client";
import { CustomerFilters, SavedFilter } from "@/lib/types";

export function useSavedFilters() {
  return useQuery({
    queryKey: ["saved-filters"],
    queryFn: () => api.filters.list(),
  });
}

export function useCreateSavedFilter() {
  const queryClient = useQueryClient();
  return useMutation<
    SavedFilter,
    ApiError,
    { name: string; filters: CustomerFilters }
  >({
    mutationFn: ({ name, filters }) => api.filters.create(name, filters),
    onSuccess: (filter) => {
      queryClient.invalidateQueries({ queryKey: ["saved-filters"] });
      toast.success(`Saved filter "${filter.name}"`);
    },
    onError: (error) => {
      toast.error(error.message || "Couldn't save filter");
    },
  });
}

export function useDeleteSavedFilter() {
  const queryClient = useQueryClient();
  return useMutation<{ success: true }, ApiError, string>({
    mutationFn: (id) => api.filters.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-filters"] });
      toast.success("Filter deleted");
    },
    onError: (error) => {
      toast.error(error.message || "Couldn't delete filter");
    },
  });
}

export function useReorderSavedFilters() {
  const queryClient = useQueryClient();
  return useMutation<
    { success: true },
    ApiError,
    { id: string; order: number }[]
  >({
    mutationFn: (updates) => api.filters.reorder(updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-filters"] });
    },
    onError: () => {
      toast.error("Couldn't save the new filter order");
      queryClient.invalidateQueries({ queryKey: ["saved-filters"] });
    },
  });
}
