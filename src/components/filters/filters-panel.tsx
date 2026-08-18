"use client";

import { useState } from "react";
import { Filter, Save, X, Star } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CustomerFilters, EMPTY_FILTERS } from "@/lib/types";
import { COMPANIES } from "@/lib/constants";
import { SavedFiltersList } from "./saved-filters-list";
import {
  useCreateSavedFilter,
  useSavedFilters,
} from "@/hooks/use-saved-filters";
import { savedFilterNameSchema } from "@/lib/validations";

interface FiltersPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: CustomerFilters;
  onChange: (filters: CustomerFilters) => void;
  activeFilterCount: number;
}

export function FiltersPanel({
  open,
  onOpenChange,
  filters,
  onChange,
  activeFilterCount,
}: FiltersPanelProps) {
  const [draft, setDraft] = useState<CustomerFilters>(filters);
  const [saveName, setSaveName] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);

  const { data: savedFilters } = useSavedFilters();
  const createSavedFilter = useCreateSavedFilter();

  // Sync the draft whenever the sheet opens, so stale edits from a
  // previously-cancelled session don't linger.
  function handleOpenChange(next: boolean) {
    if (next) setDraft(filters);
    onOpenChange(next);
  }

  function toggleStatus(status: "active" | "inactive") {
    setDraft((d) => ({
      ...d,
      status: d.status.includes(status)
        ? d.status.filter((s) => s !== status)
        : [...d.status, status],
    }));
  }

  function toggleCompany(company: string) {
    setDraft((d) => ({
      ...d,
      companies: d.companies.includes(company)
        ? d.companies.filter((c) => c !== company)
        : [...d.companies, company],
    }));
  }

  function handleApply() {
    onChange(draft);
    onOpenChange(false);
  }

  function handleClearAll() {
    setDraft(EMPTY_FILTERS);
    onChange(EMPTY_FILTERS);
  }

  function handleSave() {
    const parsed = savedFilterNameSchema.safeParse(saveName);
    if (!parsed.success) {
      setSaveError(parsed.error.issues[0].message);
      return;
    }
    setSaveError(null);
    createSavedFilter.mutate(
      { name: parsed.data, filters: draft },
      { onSuccess: () => setSaveName("") }
    );
  }

  function applySavedFilter(f: CustomerFilters) {
    setDraft(f);
    onChange(f);
  }

  const draftActiveCount = countActiveFilters(draft);

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <Badge variant="default" className="tabular">
                {activeFilterCount} active
              </Badge>
            )}
          </SheetTitle>
          <SheetDescription>
            Narrow down the customer list. Filters work together with search.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto py-2">
          <section>
            <div className="mb-2 flex items-center justify-between">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Status
              </Label>
            </div>
            <div className="space-y-2">
              {(["active", "inactive"] as const).map((status) => (
                <label
                  key={status}
                  className="flex items-center gap-2 text-sm capitalize"
                >
                  <Checkbox
                    checked={draft.status.includes(status)}
                    onCheckedChange={() => toggleStatus(status)}
                  />
                  {status}
                </label>
              ))}
            </div>
          </section>

          <Separator />

          <section>
            <Label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">
              Company
            </Label>
            <div className="grid max-h-40 grid-cols-2 gap-x-3 gap-y-2 overflow-y-auto pr-1">
              {COMPANIES.map((company) => (
                <label key={company} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={draft.companies.includes(company)}
                    onCheckedChange={() => toggleCompany(company)}
                  />
                  <span className="truncate">{company}</span>
                </label>
              ))}
            </div>
          </section>

          <Separator />

          <section>
            <Label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">
              Last Contact Date Range
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="date-from" className="mb-1 block text-xs">
                  From
                </Label>
                <Input
                  id="date-from"
                  type="date"
                  value={draft.dateFrom ?? ""}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, dateFrom: e.target.value || null }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="date-to" className="mb-1 block text-xs">
                  To
                </Label>
                <Input
                  id="date-to"
                  type="date"
                  value={draft.dateTo ?? ""}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, dateTo: e.target.value || null }))
                  }
                />
              </div>
            </div>
          </section>

          <Separator />

          <section className="grid grid-cols-1 gap-3">
            <div>
              <Label htmlFor="phone-filter" className="mb-1 block text-xs uppercase tracking-wide text-muted-foreground">
                Phone Number
              </Label>
              <Input
                id="phone-filter"
                placeholder="(555) 123-4567"
                value={draft.phoneContains}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, phoneContains: e.target.value }))
                }
              />
            </div>
            <div>
              <Label htmlFor="email-filter" className="mb-1 block text-xs uppercase tracking-wide text-muted-foreground">
                Email Contains
              </Label>
              <Input
                id="email-filter"
                placeholder="@acme.com"
                value={draft.emailContains}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, emailContains: e.target.value }))
                }
              />
            </div>
          </section>

          <Separator />

          <section>
            <Label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">
              Save this combination
            </Label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. VIP prospects"
                value={saveName}
                onChange={(e) => {
                  setSaveName(e.target.value);
                  setSaveError(null);
                }}
              />
              <Button
                variant="outline"
                onClick={handleSave}
                disabled={createSavedFilter.isPending || draftActiveCount === 0}
              >
                <Save className="h-3.5 w-3.5" />
                Save
              </Button>
            </div>
            {saveError && (
              <p className="mt-1 text-xs font-medium text-destructive">{saveError}</p>
            )}
            {draftActiveCount === 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                Set at least one filter above before saving.
              </p>
            )}
          </section>

          {savedFilters && savedFilters.length > 0 && (
            <>
              <Separator />
              <section>
                <Label className="mb-2 flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                  <Star className="h-3 w-3" />
                  Saved Filters
                </Label>
                <SavedFiltersList
                  savedFilters={savedFilters}
                  onApply={applySavedFilter}
                />
              </section>
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border pt-4">
          <Button variant="ghost" onClick={handleClearAll}>
            <X className="h-3.5 w-3.5" />
            Clear All
          </Button>
          <Button onClick={handleApply}>Apply Filters</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function countActiveFilters(f: CustomerFilters): number {
  let count = 0;
  if (f.search.trim()) count++;
  if (f.status.length > 0) count++;
  if (f.companies.length > 0) count++;
  if (f.emailContains.trim()) count++;
  if (f.phoneContains.trim()) count++;
  if (f.dateFrom || f.dateTo) count++;
  return count;
}
