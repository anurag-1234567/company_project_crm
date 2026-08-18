import { v4 as uuid } from "uuid";
import { Customer } from "./types";
import { COMPANIES } from "./constants";

const FIRST_NAMES = [
  "Alice", "Bob", "Charlie", "Diana", "Ethan", "Fiona", "George", "Hannah",
  "Ian", "Julia", "Kevin", "Laura", "Marcus", "Nora", "Oscar", "Priya",
  "Quinn", "Rachel", "Sam", "Tara", "Umar", "Vera", "Will", "Ximena",
  "Yusuf", "Zoe",
];

const LAST_NAMES = [
  "Green", "Ross", "Davis", "Baker", "Chen", "Patel", "Kim", "Nguyen",
  "Martinez", "Johnson", "Ford", "Bennett", "Cole", "Reyes", "Fischer",
  "Okafor", "Singh", "Wallace", "Torres", "Hayes",
];


function pick<T>(arr: readonly T[], seed: number): T {
  return arr[seed % arr.length];
}

function randomDateWithin(days: number, seed: number): string {
  const now = Date.now();
  const past = now - (seed % days) * 24 * 60 * 60 * 1000;
  return new Date(past).toISOString();
}

export function generateSeedCustomers(count = 150): Customer[] {
  const customers: Customer[] = [];
  for (let i = 0; i < count; i++) {
    const first = pick(FIRST_NAMES, i);
    const last = pick(LAST_NAMES, i * 7 + 3);
    const name = `${first} ${last}`;
    const company = pick(COMPANIES, i * 3 + 1);
    const status = i % 3 === 0 ? "inactive" : "active";
    const domain = company.toLowerCase().replace(/[^a-z]/g, "") + ".com";

    customers.push({
      id: uuid(),
      name,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@${domain}`,
      phone: `+1 (555) ${String(100 + (i % 900)).padStart(3, "0")}-${String(
        1000 + ((i * 37) % 9000)
      ).padStart(4, "0")}`,
      company,
      status,
      lastContactDate: randomDateWithin(120, i * 13 + 5),
      notes:
        i % 5 === 0
          ? "Met at conference. Follow up next quarter about renewal."
          : "",
      createdAt: randomDateWithin(365, i * 19 + 2),
      order: i,
    });
  }
  return customers;
}
