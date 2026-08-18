import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";

// Next.js 14's generated route types expect `params` as a plain object
// here, not a Promise (see the matching comment in
// api/customers/[id]/route.ts for the full explanation).
interface Params {
  params: { id: string };
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const store = getStore();
  const target = store.savedFilters.find((f) => f.id === id);

  if (!target) {
    return NextResponse.json({ error: "Filter not found" }, { status: 404 });
  }
  if (target.isPreset) {
    return NextResponse.json(
      { error: "Built-in filter templates can't be deleted" },
      { status: 403 }
    );
  }

  store.savedFilters = store.savedFilters.filter((f) => f.id !== id);
  return NextResponse.json({ success: true });
}
