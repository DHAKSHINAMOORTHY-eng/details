# Advanced CRM Dashboard

A production-ready customer management dashboard built with Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui-style components on Radix primitives, and TanStack Query.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. The app runs entirely against an in-memory mock API (`lib/api.ts`) seeded with 150 deterministic customer records — no external services or environment variables required.

Other scripts:

```bash
npm run build      # production build (also type-checks + lints)
npm run typecheck  # tsc --noEmit
npm run lint       # next lint
```

## Architecture

- **`app/`** — Next.js App Router entry (`layout.tsx`, `page.tsx`, `providers.tsx` for the TanStack Query client + toaster).
- **`lib/api.ts`** — Simulated backend: in-memory store, artificial latency, and the same function signatures a real REST client would have (`fetchCustomers`, `createCustomer`, `updateCustomer`, `deleteCustomer`, `fetchDashboardStats`, saved-filter CRUD). Swapping in a real API means replacing this file's internals only — every hook and component already treats it as an async data source.
- **`lib/types.ts`** — All domain types: `Customer`, `CustomerFilters`, `SortState`, `SavedFilter`, paged results, etc.
- **`lib/validation.ts`** — Zod schema for the customer form (email format, phone format, required fields).
- **`lib/mock-data.ts`** — Deterministic (seeded) generator for the 150-row dataset so the UI is reproducible across reloads and builds.
- **`hooks/use-customers.ts`** — TanStack Query hooks: list/detail queries with `staleTime` + `placeholderData` for smooth pagination, mutations with cache invalidation, and optimistic updates for edits and saved-filter reordering.
- **`hooks/use-debounce.ts`** — Debounces the search input (300ms) before it hits the query key, avoiding refetch-per-keystroke.
- **`components/ui/`** — Local, dependency-light UI primitives following the shadcn/ui pattern (Button, Card, Dialog, Sheet, Select, Checkbox, Popover, Dropdown Menu, Toast, Form field wrappers, Table). Built directly on Radix UI primitives rather than pulled from a registry, so there are no hidden dependencies.
- **`components/dashboard/`** — `AppShell` (sidebar + topbar) and `OverviewCards` (Total Customers / Active Leads / Contacted This Week with trend badges).
- **`components/customers/`**
  - `customers-toolbar.tsx` — search input + filters trigger + Add Customer.
  - `customer-filters-panel.tsx` — the advanced filter popover: status, company, date range, phone, email, save-filter, and templates.
  - `saved-filters-list.tsx` — drag-and-drop reorderable saved filters, built with `@dnd-kit`.
  - `customer-table.tsx` — sortable, paginated table with a responsive card layout on small screens.
  - `customer-form-dialog.tsx` — add/edit form (`react-hook-form` + `zod`), inline validation errors, toast on success/failure, submit-button disabling.
  - `customer-details-sheet.tsx` — slide-in drawer with full customer detail, edit entry point, and a delete confirmation dialog.

## Design decisions & assumptions

- **Dark, data-dense theme.** The brief's screenshots show a dark navy CRM UI; the token system in `app/globals.css` follows that (deep charcoal background, indigo primary accent, green/amber/red status colors), expressed as CSS variables so a light theme is a drop-in swap.
- **Date range filter uses native `<input type="date">` pair** rather than a custom calendar widget, to keep the dependency surface minimal while still meeting the "date range picker" requirement. Swappable for `react-day-picker` later without touching the surrounding filter logic.
- **Drag-and-drop scope**: implemented for reordering saved filters inside the filters panel (one of the three options the brief allowed), using `@dnd-kit` (not native HTML5 DnD).
- **Optimistic updates**: customer edits and saved-filter reordering apply optimistically and roll back on failure — TanStack Query's recommended pattern — as the bonus "optimistic updates" item calls out.
- **Debounced, server-shaped search**: search text flows into the same `CustomerQuery` object used for filtering/sorting/pagination, so it composes cleanly with every other control and hits the mock "API" through one code path.
- **Seed dataset name/phone mix**: the 150 generated customers use a randomized 60-70% Indian names (with `+91` mobile numbers) and 30-40% foreign names (US, UK, Germany, Australia, Brazil, Japan, Nigeria phone formats), per the brief's data-realism request. See `lib/mock-data.ts`.

## Known simplifications (documented per the brief's request to note assumptions)

- The mock API resets to its seeded dataset on every server restart (in-memory only, no persistence layer).
- CSV export always exports every customer matching the current search/filters/sort (not just the current page).
- Theme preference is stored in `localStorage` and defaults to dark on first visit.

## Bonus features implemented

- **Bulk actions** — row checkboxes (desktop table + mobile cards) with a "select all on page" control, plus a bulk-actions bar for setting status (Active/Inactive) or deleting multiple customers at once, with a confirmation dialog for bulk delete.
- **CSV export** — exports the current filtered/sorted customer list as a downloadable `.csv` (`lib/csv-export.ts`).
- **Dark/light mode toggle** — topbar button (`hooks/use-theme.ts`), persisted to `localStorage`; the light theme's CSS variables were already defined in `app/globals.css`.
- **Keyboard shortcut** — `Cmd+K` / `Ctrl+K` opens the filters panel from anywhere on the page.
