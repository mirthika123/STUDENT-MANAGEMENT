import type { RefObject } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  id?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search by student name or ID...',
  label = 'Search records',
  id = 'record-search-input',
  inputRef,
}: SearchBarProps) {
  return (
    <div className="relative w-full sm:max-w-xs md:max-w-sm">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="searchbox"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl border border-[#26364F] bg-[#0F172A] pl-10 pr-9 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] transition-colors focus-visible:border-[#3B82F6] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#3B82F6]"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search query"
          className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#1E2F4D] hover:text-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-[#3B82F6]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
