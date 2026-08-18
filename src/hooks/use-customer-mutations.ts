import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api-client";
import { Customer, CustomerInput } from "@/lib/types";

/**
 * All mutations invalidate the `customers` query key on success, which
 * refetches whatever page/filter/sort the user currently has open -- this is
 * the "refetch after mutations" behavior called for in the brief. We use
 * invalidate rather than manual cache writes because the source of truth
 * (search/filter/sort/pagination) lives server-side.
 *
 * Explicit generics (<TData, TError, TVariables>) are passed to useMutation
 * so `onError`'s `error` param can be typed as our ApiError (which carries
 * field-level validation issues) instead of the default `Error`.
 */

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation<Customer, ApiError, CustomerInput>({
    mutationFn: (input) => api.customers.create(input),
    onSuccess: (customer) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success(`${customer.name} added`);
    },
    onError: (error) => {
      toast.error(error.message || "Couldn't add customer");
    },
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();
  return useMutation<
    Customer,
    ApiError,
    { id: string; input: Partial<CustomerInput> }
  >({
    mutationFn: ({ id, input }) => api.customers.update(id, input),
    onSuccess: (customer) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success(`${customer.name} updated`);
    },
    onError: (error) => {
      toast.error(error.message || "Couldn't update customer");
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();
  return useMutation<Customer, ApiError, string>({
    mutationFn: (id) => api.customers.remove(id),
    onSuccess: (customer) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success(`${customer.name} deleted`);
    },
    onError: (error) => {
      toast.error(error.message || "Couldn't delete customer");
    },
  });
}

export function useReorderCustomers() {
  const queryClient = useQueryClient();
  return useMutation<
    { success: true },
    ApiError,
    { id: string; order: number }[]
  >({
    mutationFn: (updates) => api.customers.reorder(updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: () => {
      toast.error("Couldn't save the new order");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
  });
}
