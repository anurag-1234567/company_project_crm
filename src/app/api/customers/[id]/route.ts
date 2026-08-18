import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { customerFormSchema } from "@/lib/validations";

// Next.js 14's generated route types expect `params` as a plain object
// here, not a Promise (that change lands in Next.js 15+/16). We still
// `await` it below -- `await` on a non-Promise value is a safe no-op in
// JS/TS, so this line keeps working unchanged if this project is later
// upgraded past 14.x.
interface Params {
  params: { id: string };
}

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const store = getStore();
  const customer = store.customers.find((c) => c.id === id);
  if (!customer) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }
  return NextResponse.json(customer);
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const store = getStore();
  const index = store.customers.findIndex((c) => c.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }

  const body = await request.json();

  // Reorder-only requests (drag-and-drop) send just `{ order }` and should
  // skip full form validation.
  if (typeof body.order === "number" && Object.keys(body).length === 1) {
    store.customers[index] = { ...store.customers[index], order: body.order };
    return NextResponse.json(store.customers[index]);
  }

  const parsed = customerFormSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (parsed.data.email) {
    const emailTaken = store.customers.some(
      (c) =>
        c.id !== id &&
        c.email.toLowerCase() === parsed.data.email!.toLowerCase()
    );
    if (emailTaken) {
      return NextResponse.json(
        { error: "Validation failed", issues: { email: ["A customer with this email already exists"] } },
        { status: 409 }
      );
    }
  }

  store.customers[index] = { ...store.customers[index], ...parsed.data };
  return NextResponse.json(store.customers[index]);
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const store = getStore();
  const index = store.customers.findIndex((c) => c.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }
  const [deleted] = store.customers.splice(index, 1);
  return NextResponse.json(deleted);
}
