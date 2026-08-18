"use client";

import { useQuery } from "@tanstack/react-query";
import { Users, UserCheck, PhoneCall } from "lucide-react";
import { api } from "@/lib/api-client";
import { Skeleton } from "@/components/ui/skeleton";

const CARDS = [
  { key: "total" as const, label: "Total Customers", icon: Users },
  { key: "active" as const, label: "Active Customers", icon: UserCheck },
  { key: "contactedThisWeek" as const, label: "Contacted This Week", icon: PhoneCall },
];

export function StatsCards() {
  const { data, isLoading } = useQuery({
    queryKey: ["customer-stats"],
    queryFn: () => api.customers.stats(),
  });

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {CARDS.map(({ key, label, icon: Icon }) => (
        <div
          key={key}
          className="flex items-center gap-3 rounded-lg border border-border bg-card p-4"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">{label}</div>
            {isLoading ? (
              <Skeleton className="mt-1 h-5 w-12" />
            ) : (
              <div className="tabular font-display text-lg font-semibold">
                {data?.[key]?.toLocaleString() ?? "—"}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
