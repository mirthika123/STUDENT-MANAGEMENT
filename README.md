# Student Management Dashboard — Sortable Data Table

An enterprise-grade, accessible **Student Management Dashboard** built with React, TypeScript, and Tailwind CSS, centered around a reusable, generic multi-column **`SortableTable`** component.

## Features

- **Multi-Column Sorting**:
  - Click any column header to cycle `Asc → Desc → Remove`, or use the **Sort order** toolbar above the table to add, toggle direction, inspect priority badges (`1`, `2`, …), remove individual conditions, or click **Clear all**.
  - Defaults to primary sorting by **Department (Ascending)** and secondary sorting by **CGPA (Descending)** to group students by department and rank top performers first.
  - Handles strings (case-insensitive, natural numeric ordering), numbers, booleans, and empty/null values safely (`null`/`undefined`/empty values are always placed last).
  - Gracefully ignores malformed or unknown sorting configurations without crashing.
- **Live Search & Filtering**:
  - Search by **Student Name** or **Student ID**.
  - Filter by **Department** (`IT`, `CSE`, `ECE`, `AI & DS`) and **Placement Eligibility** (`All`, `Eligible`, `Not Eligible`).
  - Dynamic summary cards (**Total Students**, **Average CGPA**, **Placement Eligible**) reflect active filters in real time.
- **Reusable Component Architecture**:
  - `SortableTable<T>` accepts typed `columns`, `data`, `sortConfig`, `onSortChange`, `loading`, `error`, `onRetry`, and `emptyMessage` props.
  - Includes a **Faculty & Staff** view in the sidebar demonstrating the exact same `SortableTable` component operating on a second dataset (`Employee[]`) with zero sorting logic duplication.
- **Complete UI States & Accessibility**:
  - **Empty State** (`EmptyState.tsx`) with clear filters recovery action.
  - **Loading State** (`LoadingState.tsx`) with matching skeleton rows and `aria-busy="true"`.
  - **Error State** (`ErrorState.tsx`) with `role="alert"` and a working **Retry** button.
  - Full keyboard navigation, `aria-sort` table headers, descriptive `aria-label` controls, visible focus indicators, and tabular numerals.

## Project Structure

```text
src/
  components/
    DashboardStats.tsx
    EmptyState.tsx
    ErrorState.tsx
    FilterPanel.tsx
    LoadingState.tsx
    SearchBar.tsx
    Sidebar.tsx
    SortableTable.tsx
    SortableTable.test.tsx
  data/
    employees.ts
    students.ts
  types/
    index.ts
  utils/
    sorting.ts
    sorting.test.ts
  App.tsx
  index.css
  main.tsx
```

## How Multi-Column Sorting Works

1. Active sort rules are represented as an ordered array of `SortConfig` items (`{ key: string; direction: 'asc' | 'desc' }`).
2. `sanitizeSortConfig` validates incoming rules against the table's `ColumnDef[]`, filtering out unknown column keys, non-sortable columns, duplicate keys, or invalid sort directions.
3. `sortRecords` iterates through the prioritized rules for each row pair `(rowA, rowB)`:
   - It evaluates the primary sort rule first (`Priority 1`).
   - If the comparison is non-zero, it returns immediately.
   - If the rows tie (`0`)—for example, two students in the same department—it falls through to `Priority 2`, `Priority 3`, and so on until a tie-breaker resolves or original relative order is preserved.

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Run Tests

Run the Vitest + React Testing Library test suite:

```bash
npm test
```

Run the pure sorting logic unit tests:

```bash
npx tsx --test src/utils/sorting.test.ts
```

### Build for Production

```bash
npm run build
```
