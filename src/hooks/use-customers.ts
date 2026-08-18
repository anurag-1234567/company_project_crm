import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { CustomerQueryParams } from "@/lib/types";

export const customersQueryKey = (params: CustomerQueryParams) =>
  ["customers", params] as const;

export function useCustomers(params: CustomerQueryParams) {
  return useQuery({
    queryKey: customersQueryKey(params),
    queryFn: () => api.customers.list(params),
    // keeps the previous page's rows on screen while the next page loads,
    // instead of flashing a loading state on every click
    placeholderData: keepPreviousData,
  });
}
