import { NextResponse } from "next/server";
import { getStore } from "@/lib/db";

export async function GET() {
  const store = getStore();
  const total = store.customers.length;
  const active = store.customers.filter((c) => c.status === "active").length;
  const inactive = total - active;

  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const contactedThisWeek = store.customers.filter(
    (c) => new Date(c.lastContactDate).getTime() >= weekAgo
  ).length;

  return NextResponse.json({ total, active, inactive, contactedThisWeek });
}
