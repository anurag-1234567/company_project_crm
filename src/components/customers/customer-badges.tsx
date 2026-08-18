import { Badge } from "@/components/ui/badge";
import { CustomerStatus } from "@/lib/types";
import { cn, colorFromString, initials } from "@/lib/utils";

export function StatusBadge({ status }: { status: CustomerStatus }) {
  return (
    <Badge variant={status === "active" ? "success" : "secondary"} className="capitalize">
      <span
        className={cn(
          "mr-1.5 h-1.5 w-1.5 rounded-full",
          status === "active" ? "bg-success-foreground" : "bg-muted-foreground"
        )}
      />
      {status}
    </Badge>
  );
}

export function CustomerAvatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white",
        className
      )}
      style={{ backgroundColor: colorFromString(name) }}
    >
      {initials(name)}
    </div>
  );
}
