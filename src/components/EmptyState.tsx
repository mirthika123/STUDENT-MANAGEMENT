import { Database } from 'lucide-react';

interface EmptyStateProps {
  message?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({
  message = 'No Student Records Found',
  description = 'There are currently no records matching your selection.',
  action,
}: EmptyStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-fade-in flex flex-col items-center justify-center px-6 py-14 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#26364F] bg-[#0F172A] text-[#60A5FA] shadow-inner shadow-[#0B1220]">
        <Database className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-base font-semibold text-[#F8FAFC]">
        {message}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-[#94A3B8]">{description}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-5 inline-flex h-10 items-center rounded-xl bg-[#3B82F6] px-4 text-sm font-medium text-white transition-all duration-150 hover:bg-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
