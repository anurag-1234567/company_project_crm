# CRM Dashboard

A customer management dashboard built with Next.js (App Router), TypeScript,
Tailwind CSS, shadcn/ui-style components, TanStack Query, and dnd-kit.

## Getting started

Requires Node.js 18.17+.

```bash
npm install
npm run dev
```

Open http://localhost:3000. You'll land on `/dashboard`. The app seeds 150
mock customers into an in-memory store on first request — no database or
login needed.

## Routes

- `/dashboard` — full customer management: stats, search, advanced filters
  (with save/presets), sorting, pagination, drag-to-reorder, CSV export,
  add/edit/delete
- `/contacts` — a lighter customer list: search, sort, pagination,
  view/edit/delete, but no filters panel, saved filters, drag-reorder, or
  CSV export
- `/settings` — appearance preferences (dark/light mode toggle)

## Tech stack

- **Next.js 14 (App Router)** — pages + API routes (Route Handlers)
- **TypeScript** — strict mode
- **Tailwind CSS** — custom design tokens (see `src/app/globals.css`), not the
  default shadcn theme
- **shadcn/ui-style components** — hand-written under `src/components/ui`
  (Radix primitives + `class-variance-authority`), matching what the
  `shadcn` CLI would generate
- **TanStack Query v5** — all data fetching/caching/mutations
- **dnd-kit** — drag-and-drop for both the customer table (manual reorder
  mode) and the saved-filters list
- **react-hook-form + zod** — form state and validation
- **sonner** — toast notifications
- **next-themes** — dark/light mode, toggled from Settings

## Architecture notes

- **Data layer**: There's no external database. `src/lib/db.ts` holds an
  in-memory store on `globalThis` (survives Next.js dev-mode hot reload).
  All reads/writes go through Route Handlers in `src/app/api/**`, so
  swapping in a real database later only touches that one file plus the
  route handlers — the React layer never talks to the store directly.
- **Filtering/sorting/pagination** happen server-side (`query-customers.ts`),
  driven by query params, so the UI just reflects whatever page it's on.
- **Search is debounced** 300ms client-side (`use-debounce.ts`) before it
  triggers a fetch.
- **Drag-and-drop**: customers have a persisted `order` field. Reordering is
  opt-in via the "Reorder" toggle in the Dashboard table toolbar (dragging
  while sorted/filtered would be confusing) — toggling it switches the
  query to sort by manual `order` and reveals drag handles. The
  saved-filters list is always drag-sortable. The lighter Contacts view
  doesn't expose reordering at all.
- **Saved filters**: stored server-side with three pre-built presets
  ("Active Customers", "Recent Contacts", "Inactive Leads") seeded on
  startup; presets can't be deleted but can be reordered.
- **Mutations** invalidate the relevant TanStack Query key on success
  (rather than hand-writing cache patches), since the source of truth
  (current filters/sort/page) lives in component state, not the cache.

## Known trade-offs / what I'd do with more time

- No persistence across server restarts (by design, given no DB was
  required) — a Postgres + Prisma swap would be the natural next step.
- No authentication — this project previously had a demo login gate; it's
  been removed so the app is open by default.
- Bulk actions (select multiple, bulk edit/delete) not implemented.
- No Cmd+K shortcut, no CSV export beyond the Dashboard view.

## Project structure

```
src/
  app/
    api/                 # Route Handlers (customers, filters, stats)
    (protected)/          # Route group -- name is a leftover from when
                           # this had an auth gate; doesn't affect the URL
      dashboard/page.tsx
      contacts/page.tsx
      settings/page.tsx
      layout.tsx           # Shared sidebar shell for the three pages above
    page.tsx               # Redirects "/" to "/dashboard"
    layout.tsx              # Root layout: fonts, theme provider, query provider
    globals.css
  components/
    customers/            # Table, row, form dialog, detail drawer, etc.
    filters/                # Filters panel + saved-filters drag list
    layout/                  # Sidebar, header
    providers/                # TanStack Query + next-themes providers
    ui/                        # shadcn-style primitives
  hooks/                    # TanStack Query hooks + use-debounce
  lib/                      # types, validation, api client, db, utils
```
