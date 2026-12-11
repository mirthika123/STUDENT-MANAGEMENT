import type { ReactNode } from 'react';

export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  key: string;
  direction: SortDirection;
}

export type SortValueType = 'string' | 'number' | 'boolean' | 'date';

export type CellValue = string | number | boolean | null | undefined;

export interface ColumnDef<T extends object> {
  /** Unique property key or identifier for the column */
  key: string;
  /** Human-readable header label */
  label: string;
  /** Whether clicking this column header triggers sorting (defaults to true) */
  sortable?: boolean;
  /** Data type hint for accurate comparison */
  sortType?: SortValueType;
  /** Horizontal alignment in header and cells */
  align?: 'left' | 'right' | 'center';
  /** Optional custom value extractor for sorting nested or computed values */
  accessor?: (row: T) => CellValue;
  /** Optional custom cell renderer */
  render?: (value: CellValue, row: T) => ReactNode;
  /** Optional width hint */
  width?: string;
}

export interface SortableTableProps<T extends object> {
  /** Column definitions describing headers, sorting types, and renderers */
  columns: ColumnDef<T>[];
  /** Array of records to display */
  data: T[];
  /** Controlled active multi-column sorting rules (ordered by priority) */
  sortConfig?: SortConfig[];
  /** Callback fired when sort configuration changes */
  onSortChange?: (nextSort: SortConfig[]) => void;
  /** Displays skeleton table rows when true */
  loading?: boolean;
  /** Error message string or boolean; renders ErrorState when truthy */
  error?: string | null;
  /** Optional retry handler for ErrorState */
  onRetry?: () => void;
  /** Custom message shown when data is empty */
  emptyMessage?: string;
  /** Optional secondary guidance shown under the empty message */
  emptyDescription?: string;
  /** Optional action button inside EmptyState (e.g., Clear filters) */
  emptyAction?: {
    label: string;
    onClick: () => void;
  };
  /** Function returning a unique React key for each row */
  rowKey?: (row: T, index: number) => string;
  /** Accessible table caption for screen readers */
  caption?: string;
}

export type Department = 'IT' | 'CSE' | 'ECE' | 'AI & DS';

export type PlacementFilter = 'all' | 'eligible' | 'not-eligible';

export interface Student {
  studentId: string;
  name: string;
  department: Department;
  year: number;
  cgpa: number | null;
  attendance: number | null;
  placementEligible: boolean;
  email: string;
}

export interface Employee {
  employeeId: string;
  name: string;
  department: Department | 'Administration';
  role: string;
  experienceYears: number;
  salaryUsd: number;
  active: boolean;
  email: string;
}

export type WorkspaceView =
  | 'dashboard'
  | 'students'
  | 'academic-records'
  | 'departments'
  | 'placement-management'
  | 'reports'
  | 'settings';

export interface StudentDashboardStats {
  totalStudents: number;
  averageCgpa: number | null;
  eligibleCount: number;
  eligiblePercentage: number;
  departmentCount: number;
}
