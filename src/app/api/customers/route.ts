import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { getStore } from "@/lib/db";
import { queryCustomers } from "@/lib/query-customers";
import { customerFormSchema } from "@/lib/validations";
import { CustomerFilters, EMPTY_FILTERS, SortDirection, SortField } from "@/lib/types";

function parseFilters(params: URLSearchParams): CustomerFilters {
  const status = params.get("status");
  const companies = params.get("companies");
  return {
    search: params.get("search") ?? EMPTY_FILTERS.search,
    status: status ? (status.split(",") as CustomerFilters["status"]) : [],
    companies: companies ? companies.split(",") : [],
    emailContains: params.get("emailContains") ?? "",
    phoneContains: params.get("phoneContains") ?? "",
    dateFrom: params.get("dateFrom"),
    dateTo: params.get("dateTo"),
  };
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const page = Number(params.get("page") ?? "1");
  const pageSize = Number(params.get("pageSize") ?? "10");
  const sortField = (params.get("sortField") ?? "name") as SortField;
  const sortDirection = (params.get("sortDirection") ?? "asc") as SortDirection;
  const filters = parseFilters(params);

  const store = getStore();
  const result = queryCustomers(store.customers, {
    page,
    pageSize,
    sortField,
    sortDirection,
    filters,
  });

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = customerFormSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const store = getStore();

  const emailTaken = store.customers.some(
    (c) => c.email.toLowerCase() === parsed.data.email.toLowerCase()
  );
  if (emailTaken) {
    return NextResponse.json(
      { error: "Validation failed", issues: { email: ["A customer with this email already exists"] } },
      { status: 409 }
    );
  }

  const maxOrder = store.customers.reduce((max, c) => Math.max(max, c.order), -1);

  const newCustomer = {
    id: uuid(),
    ...parsed.data,
    company: parsed.data.company ?? "",
    notes: parsed.data.notes ?? "",
    createdAt: new Date().toISOString(),
    order: maxOrder + 1,
  };

  store.customers.unshift(newCustomer);

  return NextResponse.json(newCustomer, { status: 201 });
}
