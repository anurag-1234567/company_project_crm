import { Customer, SavedFilter } from "./types";
import { generateSeedCustomers } from "./seed-data";
import { EMPTY_FILTERS } from "./types";

/**
 * This project has no external database -- the task brief doesn't call for
 * one, and it would add setup friction for a take-home reviewer running the
 * app locally. Instead we keep an in-memory store on `globalThis`, which
 * survives Next.js's hot-module-reload in dev (a plain module-level variable
 * would be wiped on every file edit).
 *
 * Route handlers in src/app/api/** are the only code that touches this file,
 * so swapping it for a real database/ORM later only means rewriting this
 * one module.
 */

interface Store {
  customers: Customer[];
  savedFilters: SavedFilter[];
}

const PRESET_FILTERS: SavedFilter[] = [
  {
    id: "preset-active",
    name: "Active Customers",
    filters: { ...EMPTY_FILTERS, status: ["active"] },
    order: 0,
    isPreset: true,
  },
  {
    id: "preset-recent",
    name: "Recent Contacts",
    filters: {
      ...EMPTY_FILTERS,
      dateFrom: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10),
      dateTo: new Date().toISOString().slice(0, 10),
    },
    order: 1,
    isPreset: true,
  },
  {
    id: "preset-inactive",
    name: "Inactive Leads",
    filters: { ...EMPTY_FILTERS, status: ["inactive"] },
    order: 2,
    isPreset: true,
  },
];

declare global {
  // eslint-disable-next-line no-var
  var __crmStore: Store | undefined;
}

function createStore(): Store {
  return {
    customers: generateSeedCustomers(150),
    savedFilters: PRESET_FILTERS,
  };
}

export function getStore(): Store {
  if (!global.__crmStore) {
    global.__crmStore = createStore();
  }
  return global.__crmStore;
}
