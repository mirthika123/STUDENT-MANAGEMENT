import type {
  CellValue,
  ColumnDef,
  PlacementFilter,
  SortConfig,
  SortDirection,
  SortValueType,
  Student,
  StudentDashboardStats,
} from '../types';

/**
 * Checks whether a cell value should be treated as empty/missing.
 * Empty values include null, undefined, whitespace-only strings, and NaN.
 */
export function isEmptyValue(value: CellValue): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'number' && Number.isNaN(value)) return true;
  if (typeof value === 'string' && value.trim() === '') return true;
  return false;
}

/**
 * Compares two individual cell values according to the column's sortType.
 *
 * Empty value handling:
 * Empty values (null, undefined, "", NaN) are always placed at the bottom of the
 * sorted output regardless of ascending or descending direction. This ensures
 * meaningful records stay surfaced at the top in enterprise data grids.
 */
export function compareValues(
  a: CellValue,
  b: CellValue,
  direction: SortDirection,
  sortType?: SortValueType
): number {
  const aEmpty = isEmptyValue(a);
  const bEmpty = isEmptyValue(b);

  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1; // Always push empty values after non-empty values
  if (bEmpty) return -1;

  const multiplier = direction === 'asc' ? 1 : -1;

  // Numeric comparison when explicitly numeric or both values are numbers
  if (sortType === 'number' || (typeof a === 'number' && typeof b === 'number')) {
    const numA = typeof a === 'number' ? a : Number(a);
    const numB = typeof b === 'number' ? b : Number(b);

    const numAInvalid = Number.isNaN(numA);
    const numBInvalid = Number.isNaN(numB);
    if (numAInvalid && numBInvalid) return 0;
    if (numAInvalid) return 1;
    if (numBInvalid) return -1;

    if (numA < numB) return -1 * multiplier;
    if (numA > numB) return 1 * multiplier;
    return 0;
  }

  // Boolean comparison (Eligible/Active ranked before Ineligible/Inactive on desc, or false -> true on asc)
  if (sortType === 'boolean' || (typeof a === 'boolean' && typeof b === 'boolean')) {
    const boolA = Boolean(a) ? 1 : 0;
    const boolB = Boolean(b) ? 1 : 0;
    return (boolA - boolB) * multiplier;
  }

  // Date comparison when sortType === 'date'
  if (sortType === 'date') {
    const timeA = new Date(String(a)).getTime();
    const timeB = new Date(String(b)).getTime();
    if (Number.isNaN(timeA) && Number.isNaN(timeB)) return 0;
    if (Number.isNaN(timeA)) return 1;
    if (Number.isNaN(timeB)) return -1;
    return (timeA - timeB) * multiplier;
  }

  // Default case-insensitive string comparison with natural numeric awareness
  const strA = String(a).trim();
  const strB = String(b).trim();
  return (
    strA.localeCompare(strB, undefined, {
      sensitivity: 'base',
      numeric: true,
    }) * multiplier
  );
}

/**
 * Validates and normalizes an incoming SortConfig array against the table's columns.
 *
 * Defensive rules:
 * - Non-array, null, or undefined sortConfig returns an empty list.
 * - Entries missing a valid string key or matching column are ignored safely.
 * - Entries referencing non-sortable columns (`sortable === false`) are ignored.
 * - Entries with invalid directions (anything other than 'asc' or 'desc') are ignored.
 * - Duplicate keys keep only their first priority occurrence.
 */
export function sanitizeSortConfig<T extends object>(
  sortConfig: SortConfig[] | null | undefined,
  columns: ColumnDef<T>[]
): SortConfig[] {
  if (!Array.isArray(sortConfig) || !Array.isArray(columns)) {
    return [];
  }

  const columnMap = new Map<string, ColumnDef<T>>();
  for (const col of columns) {
    if (col && typeof col.key === 'string') {
      columnMap.set(col.key, col);
    }
  }

  const seenKeys = new Set<string>();
  const validRules: SortConfig[] = [];

  for (const rule of sortConfig) {
    if (!rule || typeof rule !== 'object') continue;
    if (typeof rule.key !== 'string' || !rule.key) continue;
    if (rule.direction !== 'asc' && rule.direction !== 'desc') continue;

    const column = columnMap.get(rule.key);
    if (!column || column.sortable === false) continue;
    if (seenKeys.has(rule.key)) continue;

    seenKeys.add(rule.key);
    validRules.push({ key: rule.key, direction: rule.direction });
  }

  return validRules;
}

/**
 * Sorts an array of records across multiple columns in priority order.
 *
 * How Multi-Column Sorting Works:
 * 1. First, `sanitizeSortConfig` filters out any invalid, duplicate, or non-sortable
 *    sort rules so malformed configurations never crash the application.
 * 2. We create a shallow copy (`[...data]`) so the original dataset is never mutated.
 * 3. For each pair of rows `(rowA, rowB)`, we iterate sequentially through the
 *    prioritized `validSortRules` array (Priority 1 -> Priority 2 -> Priority N).
 * 4. At the first rule where `rowA` and `rowB` differ (`comparison !== 0`), we return
 *    that comparison result immediately.
 * 5. If `rowA` and `rowB` tie (`comparison === 0`) on a higher-priority column
 *    (e.g., both students belong to the "CSE" department), the loop falls through
 *    to the next sort rule (e.g., CGPA descending) to break the tie.
 * 6. If all active sort rules result in a tie, `0` is returned so JavaScript's
 *    stable sort preserves the original relative row order.
 */
export function sortRecords<T extends object>(
  data: T[],
  sortConfig: SortConfig[] | null | undefined,
  columns: ColumnDef<T>[]
): T[] {
  if (!Array.isArray(data)) {
    return [];
  }

  const validRules = sanitizeSortConfig(sortConfig, columns);
  if (validRules.length === 0) {
    return [...data];
  }

  const columnMap = new Map<string, ColumnDef<T>>();
  for (const col of columns) {
    columnMap.set(col.key, col);
  }

  return [...data].sort((rowA, rowB) => {
    for (const rule of validRules) {
      const col = columnMap.get(rule.key);
      if (!col) continue;

      const valueA = col.accessor
        ? col.accessor(rowA)
        : ((rowA as Record<string, unknown>)[col.key] as CellValue);
      const valueB = col.accessor
        ? col.accessor(rowB)
        : ((rowB as Record<string, unknown>)[col.key] as CellValue);

      const comparison = compareValues(valueA, valueB, rule.direction, col.sortType);
      if (comparison !== 0) {
        return comparison;
      }
    }
    return 0;
  });
}

/**
 * Cycles a column's sort state inside a multi-column sort stack:
 * - Not currently sorted -> appends `{ key, direction: 'asc' }` at the next priority
 * - Currently 'asc'      -> toggles to 'desc' at the same priority position
 * - Currently 'desc'     -> removes the column from the sort stack
 */
export function toggleColumnSort(
  currentSort: SortConfig[],
  columnKey: string
): SortConfig[] {
  const safeSort = Array.isArray(currentSort) ? currentSort : [];
  const existingIndex = safeSort.findIndex((item) => item.key === columnKey);

  if (existingIndex === -1) {
    return [...safeSort, { key: columnKey, direction: 'asc' }];
  }

  const currentRule = safeSort[existingIndex];
  if (currentRule.direction === 'asc') {
    return safeSort.map((item, idx) =>
      idx === existingIndex ? { ...item, direction: 'desc' } : item
    );
  }

  return safeSort.filter((_, idx) => idx !== existingIndex);
}

/**
 * Explicitly updates the direction ('asc' or 'desc') of an active sort rule.
 */
export function updateSortDirection(
  currentSort: SortConfig[],
  columnKey: string,
  direction: SortDirection
): SortConfig[] {
  if (!Array.isArray(currentSort)) return [];
  return currentSort.map((item) =>
    item.key === columnKey ? { ...item, direction } : item
  );
}

/**
 * Removes a single column from the multi-column sort stack.
 */
export function removeSortColumn(
  currentSort: SortConfig[],
  columnKey: string
): SortConfig[] {
  if (!Array.isArray(currentSort)) return [];
  return currentSort.filter((item) => item.key !== columnKey);
}

/**
 * Adds a column to the end of the multi-column sort stack if not already present.
 */
export function addSortColumn(
  currentSort: SortConfig[],
  columnKey: string,
  direction: SortDirection = 'asc'
): SortConfig[] {
  const safeSort = Array.isArray(currentSort) ? currentSort : [];
  if (safeSort.some((item) => item.key === columnKey)) {
    return safeSort;
  }
  return [...safeSort, { key: columnKey, direction }];
}

/**
 * Filters student records by search query (Name or Student ID), Department,
 * and Placement Eligibility.
 */
export function filterStudents(
  students: Student[],
  options: {
    searchQuery: string;
    department: string;
    placementFilter: PlacementFilter;
  }
): Student[] {
  if (!Array.isArray(students)) return [];

  const normalizedQuery = options.searchQuery.trim().toLowerCase();

  return students.filter((student) => {
    if (normalizedQuery) {
      const matchesName = student.name.toLowerCase().includes(normalizedQuery);
      const matchesId = student.studentId.toLowerCase().includes(normalizedQuery);
      const matchesEmail = student.email.toLowerCase().includes(normalizedQuery);
      if (!matchesName && !matchesId && !matchesEmail) return false;
    }

    if (options.department !== 'all' && student.department !== options.department) {
      return false;
    }

    if (options.placementFilter === 'eligible' && !student.placementEligible) {
      return false;
    }

    if (options.placementFilter === 'not-eligible' && student.placementEligible) {
      return false;
    }

    return true;
  });
}

/**
 * Computes summary metrics (Total Students, Average CGPA, Placement Eligible)
 * safely even when records contain null CGPAs or the array is empty.
 */
export function computeStudentStats(students: Student[]): StudentDashboardStats {
  if (!Array.isArray(students) || students.length === 0) {
    return {
      totalStudents: 0,
      averageCgpa: null,
      eligibleCount: 0,
      eligiblePercentage: 0,
      departmentCount: 0,
    };
  }

  const validCgpas = students
    .map((s) => s.cgpa)
    .filter((cgpa): cgpa is number => typeof cgpa === 'number' && !Number.isNaN(cgpa));

  const averageCgpa =
    validCgpas.length > 0
      ? validCgpas.reduce((sum, val) => sum + val, 0) / validCgpas.length
      : null;

  const eligibleCount = students.filter((s) => s.placementEligible).length;
  const eligiblePercentage = Math.round((eligibleCount / students.length) * 100);
  const departmentCount = new Set(
    students.map((s) => s.department).filter(Boolean)
  ).size;

  return {
    totalStudents: students.length,
    averageCgpa,
    eligibleCount,
    eligiblePercentage,
    departmentCount,
  };
}
