import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Plus, X } from 'lucide-react';
import type { CellValue, ColumnDef, SortConfig, SortableTableProps } from '../types';
import {
  addSortColumn,
  removeSortColumn,
  sanitizeSortConfig,
  sortRecords,
  toggleColumnSort,
  updateSortDirection,
} from '../utils/sorting';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { LoadingState } from './LoadingState';

interface ExtendedSortableTableProps<T extends object>
  extends SortableTableProps<T> {
  compact?: boolean;
}

/**
 * Reusable, accessible multi-column SortableTable component.
 *
 * Works with any typed record array `T` via `columns: ColumnDef<T>[]`.
 * Supports both controlled (`sortConfig` + `onSortChange`) and uncontrolled
 * sorting modes, handles Loading / Error / Empty states, and safely ignores
 * invalid sorting configurations without crashing.
 */
export function SortableTable<T extends object>({
  columns,
  data,
  sortConfig,
  onSortChange,
  loading = false,
  error = null,
  onRetry,
  emptyMessage = 'No student records found',
  emptyDescription,
  emptyAction,
  rowKey,
  caption,
  compact = false,
}: ExtendedSortableTableProps<T>) {
  const [internalSort, setInternalSort] = useState<SortConfig[]>([]);
  const isControlled = sortConfig !== undefined;
  const rawSortConfig = isControlled ? sortConfig : internalSort;

  const updateSort = (nextSort: SortConfig[]) => {
    if (!isControlled) {
      setInternalSort(nextSort);
    }
    onSortChange?.(nextSort);
  };

  // Normalize and validate sort rules so invalid keys or directions never crash rendering
  const activeSortRules = useMemo(
    () => sanitizeSortConfig(rawSortConfig, columns),
    [rawSortConfig, columns]
  );

  // Memoize multi-column sorted rows
  const sortedRows = useMemo(
    () => sortRecords(data, activeSortRules, columns),
    [data, activeSortRules, columns]
  );

  const columnLookup = useMemo(() => {
    const map = new Map<string, ColumnDef<T>>();
    for (const col of columns) {
      map.set(col.key, col);
    }
    return map;
  }, [columns]);

  const sortPriorityLookup = useMemo(() => {
    const map = new Map<string, { priority: number; direction: 'asc' | 'desc' }>();
    activeSortRules.forEach((rule, index) => {
      map.set(rule.key, { priority: index + 1, direction: rule.direction });
    });
    return map;
  }, [activeSortRules]);

  const availableColumnsToAdd = useMemo(
    () =>
      columns.filter(
        (col) => col.sortable !== false && !sortPriorityLookup.has(col.key)
      ),
    [columns, sortPriorityLookup]
  );

  const handleHeaderClick = (columnKey: string) => {
    updateSort(toggleColumnSort(activeSortRules, columnKey));
  };

  const handleToggleRuleDirection = (columnKey: string) => {
    const current = sortPriorityLookup.get(columnKey);
    if (!current) return;
    const nextDirection = current.direction === 'asc' ? 'desc' : 'asc';
    updateSort(updateSortDirection(activeSortRules, columnKey, nextDirection));
  };

  const handleRemoveRule = (columnKey: string) => {
    updateSort(removeSortColumn(activeSortRules, columnKey));
  };

  const handleClearAll = () => {
    updateSort([]);
  };

  const handleAddSortSelect = (columnKey: string) => {
    if (!columnKey) return;
    updateSort(addSortColumn(activeSortRules, columnKey, 'asc'));
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#26364F] bg-[#17243B] shadow-md shadow-[#0B1220]/40">
      {/* Multi-Column Sort Priority Toolbar */}
      <div
        aria-label="Multi-column sorting controls"
        className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26364F] bg-[#111C32] px-4 py-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] whitespace-nowrap">
            <span>
              {activeSortRules.length > 0
                ? `Active sorting (${activeSortRules.length}):`
                : 'Sort order:'}
            </span>
          </span>

          {activeSortRules.length === 0 ? (
            <span className="text-xs text-[#94A3B8]">
              Default order — click any column header or add a sort rule
            </span>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {activeSortRules.map((rule, index) => {
                const col = columnLookup.get(rule.key);
                const colLabel = col?.label ?? rule.key;
                const isAsc = rule.direction === 'asc';
                return (
                  <div
                    key={rule.key}
                    className="inline-flex h-8 items-center overflow-hidden rounded-lg border border-[#3B82F6]/40 bg-[#0F172A] text-xs transition-colors hover:border-[#60A5FA]/60"
                  >
                    <span
                      aria-label={`Priority ${index + 1}`}
                      className="flex h-full items-center bg-[#3B82F6] px-2 font-mono font-semibold text-white tabular-nums"
                    >
                      {index + 1}
                    </span>
                    <span className="px-2.5 font-medium text-[#F8FAFC] whitespace-nowrap">
                      {colLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleRuleDirection(rule.key)}
                      aria-label={`Change ${colLabel} sort direction, currently ${
                        isAsc ? 'ascending' : 'descending'
                      }`}
                      className="inline-flex h-full items-center gap-1 border-l border-[#26364F] px-2 font-medium text-[#60A5FA] transition-colors hover:bg-[#1E2F4D] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#60A5FA]"
                    >
                      {isAsc ? (
                        <>
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Asc</span>
                        </>
                      ) : (
                        <>
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Desc</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveRule(rule.key)}
                      aria-label={`Remove ${colLabel} from sorting`}
                      className="inline-flex h-full items-center border-l border-[#26364F] px-1.5 text-[#94A3B8] transition-colors hover:bg-[#1E2F4D] hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#60A5FA]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {availableColumnsToAdd.length > 0 && (
            <div className="relative flex items-center">
              <Plus
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#94A3B8]"
                aria-hidden="true"
              />
              <select
                aria-label="Add sort column"
                value=""
                onChange={(e) => handleAddSortSelect(e.target.value)}
                className="h-8 rounded-lg border border-[#26364F] bg-[#0F172A] pl-7 pr-2.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#3B82F6]/60 focus-visible:border-[#3B82F6] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
              >
                <option value="" disabled>
                  Add sort column
                </option>
                {availableColumnsToAdd.map((col) => (
                  <option key={col.key} value={col.key}>
                    {col.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeSortRules.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex h-8 items-center rounded-lg border border-[#26364F] bg-[#0F172A] px-2.5 text-xs font-medium text-[#F8FAFC] whitespace-nowrap shrink-0 transition-colors hover:border-[#3B82F6]/60 hover:bg-[#1E2F4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Data / Loading / Error / Empty Body */}
      {loading ? (
        <LoadingState columnCount={columns.length} rowCount={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : sortedRows.length === 0 ? (
        <EmptyState
          message={emptyMessage}
          description={emptyDescription}
          action={emptyAction}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            {caption && <caption className="sr-only">{caption}</caption>}
            <thead className="border-b border-[#26364F] bg-[#0B1220] text-xs font-semibold text-[#94A3B8]">
              <tr>
                {columns.map((col) => {
                  const isSortable = col.sortable !== false;
                  const sortState = sortPriorityLookup.get(col.key);
                  const ariaSort: 'ascending' | 'descending' | 'none' = sortState
                    ? sortState.direction === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none';

                  const alignClass =
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left';

                  const flexAlignClass =
                    col.align === 'right'
                      ? 'justify-end'
                      : col.align === 'center'
                        ? 'justify-center'
                        : 'justify-start';

                  const nextActionText = !sortState
                    ? 'Click to sort ascending.'
                    : sortState.direction === 'asc'
                      ? 'Currently ascending. Click to sort descending.'
                      : 'Currently descending. Click to remove sort.';

                  return (
                    <th
                      key={col.key}
                      scope="col"
                      aria-sort={isSortable ? ariaSort : undefined}
                      style={col.width ? { width: col.width } : undefined}
                      className={`h-11 px-3 font-semibold whitespace-nowrap ${alignClass}`}
                    >
                      {isSortable ? (
                        <button
                          type="button"
                          onClick={() => handleHeaderClick(col.key)}
                          aria-label={`Sort by ${col.label}${
                            sortState ? `, priority ${sortState.priority}` : ''
                          }. ${nextActionText}`}
                          className={`group inline-flex w-full items-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] ${flexAlignClass} ${
                            sortState
                              ? 'text-[#60A5FA]'
                              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          <span>{col.label}</span>
                          {sortState ? (
                            <span className="inline-flex items-center gap-0.5 text-[#60A5FA]">
                              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded bg-[#3B82F6]/25 px-1 font-mono text-[11px] font-semibold text-[#60A5FA] tabular-nums">
                                {sortState.priority}
                              </span>
                              {sortState.direction === 'asc' ? (
                                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </span>
                          ) : (
                            <ArrowUpDown
                              className="h-3.5 w-3.5 text-[#94A3B8]/60 opacity-60 transition-opacity group-hover:opacity-100"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      ) : (
                        <span>{col.label}</span>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26364F] bg-[#17243B]">
              {sortedRows.map((row, rowIndex) => {
                const key = rowKey ? rowKey(row, rowIndex) : String(rowIndex);
                return (
                  <tr
                    key={key}
                    className={`${
                      compact ? 'h-10' : 'h-12'
                    } odd:bg-[#17243B] even:bg-[#132036] transition-colors duration-150 hover:bg-[#1E2F4D]`}
                  >
                    {columns.map((col) => {
                      const rawValue = col.accessor
                        ? col.accessor(row)
                        : ((row as Record<string, unknown>)[col.key] as CellValue);

                      const alignClass =
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-left';

                      const rendered = col.render
                        ? col.render(rawValue, row)
                        : rawValue === null ||
                            rawValue === undefined ||
                            rawValue === ''
                          ? '—'
                          : String(rawValue);

                      return (
                        <td
                          key={col.key}
                          className={`px-3 ${
                            compact ? 'py-1.5' : 'py-2.5'
                          } text-sm text-[#F8FAFC] whitespace-nowrap ${alignClass}`}
                        >
                          {rendered}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
