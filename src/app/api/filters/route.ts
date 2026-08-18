import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { getStore } from "@/lib/db";
import { savedFilterNameSchema } from "@/lib/validations";
import { z } from "zod";

const filterShape = z.object({
  search: z.string(),
  status: z.array(z.enum(["active", "inactive"])),
  companies: z.array(z.string()),
  emailContains: z.string(),
  phoneContains: z.string(),
  dateFrom: z.string().nullable(),
  dateTo: z.string().nullable(),
});

const createSavedFilterSchema = z.object({
  name: savedFilterNameSchema,
  filters: filterShape,
});

export async function GET() {
  const store = getStore();
  const sorted = [...store.savedFilters].sort((a, b) => a.order - b.order);
  return NextResponse.json(sorted);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = createSavedFilterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const store = getStore();
  const maxOrder = store.savedFilters.reduce((max, f) => Math.max(max, f.order), -1);

  const newFilter = {
    id: uuid(),
    name: parsed.data.name,
    filters: parsed.data.filters,
    order: maxOrder + 1,
  };

  store.savedFilters.push(newFilter);
  return NextResponse.json(newFilter, { status: 201 });
}
