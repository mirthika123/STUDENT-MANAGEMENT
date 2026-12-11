import { RotateCcw } from 'lucide-react';
import type { PlacementFilter } from '../types';

interface FilterPanelProps {
  department: string;
  departments: string[];
  onDepartmentChange: (department: string) => void;
  placementFilter?: PlacementFilter;
  onPlacementFilterChange?: (filter: PlacementFilter) => void;
  showPlacementFilter?: boolean;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function FilterPanel({
  department,
  departments,
  onDepartmentChange,
  placementFilter = 'all',
  onPlacementFilterChange,
  showPlacementFilter = true,
  hasActiveFilters,
  onClearFilters,
}: FilterPanelProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <label
          htmlFor="department-filter-select"
          className="text-xs font-medium text-[#94A3B8] whitespace-nowrap"
        >
          Department
        </label>
        <select
          id="department-filter-select"
          aria-label="Filter by department"
          value={department}
          onChange={(e) => onDepartmentChange(e.target.value)}
          className="h-10 rounded-xl border border-[#26364F] bg-[#0F172A] px-3 text-sm text-[#F8FAFC] transition-colors focus-visible:border-[#3B82F6] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#3B82F6]"
        >
          <option value="all">All Departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      {showPlacementFilter && onPlacementFilterChange && (
        <div
          role="group"
          aria-label="Filter by placement eligibility"
          className="inline-flex h-10 items-center rounded-xl border border-[#26364F] bg-[#0F172A] p-1"
        >
          {(
            [
              { value: 'all', label: 'All' },
              { value: 'eligible', label: 'Eligible' },
              { value: 'not-eligible', label: 'Not Eligible' },
            ] as const
          ).map((option) => {
            const active = placementFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onPlacementFilterChange(option.value)}
                className={`h-8 rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#60A5FA] ${
                  active
                    ? 'bg-[#3B82F6] text-white shadow-xs'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#26364F] bg-[#0F172A] px-3 text-xs font-medium text-[#F8FAFC] whitespace-nowrap shrink-0 transition-colors hover:border-[#3B82F6]/60 hover:bg-[#1E2F4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
          <span>Clear Filters</span>
        </button>
      )}
    </div>
  );
}
