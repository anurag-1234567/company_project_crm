import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { z } from "zod";

const reorderSchema = z.object({
  updates: z.array(z.object({ id: z.string(), order: z.number() })),
});

/**
 * Bulk endpoint so a single drag-and-drop drop only costs one request
 * instead of one PATCH per shifted row.
 */
export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reorder payload" }, { status: 400 });
  }

  const store = getStore();
  const orderById = new Map(parsed.data.updates.map((u) => [u.id, u.order]));

  store.customers = store.customers.map((c) =>
    orderById.has(c.id) ? { ...c, order: orderById.get(c.id)! } : c
  );

  return NextResponse.json({ success: true });
}
