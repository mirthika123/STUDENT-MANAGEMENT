interface LoadingStateProps {
  columnCount?: number;
  rowCount?: number;
}

export function LoadingState({
  columnCount = 7,
  rowCount = 6,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading records"
      className="w-full overflow-hidden"
    >
      <span className="sr-only">Loading table records...</span>
      <div className="divide-y divide-[#26364F]">
        <div className="grid grid-cols-4 gap-4 bg-[#111C32] px-4 py-3 sm:grid-cols-7">
          {Array.from({ length: Math.min(columnCount, 7) }).map((_, colIdx) => (
            <div
              key={colIdx}
              className="h-3.5 animate-pulse rounded bg-[#26364F]"
            />
          ))}
        </div>

        {Array.from({ length: rowCount }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="grid h-11 grid-cols-4 items-center gap-4 px-4 sm:grid-cols-7"
          >
            {Array.from({ length: Math.min(columnCount, 7) }).map((_, colIdx) => (
              <div
                key={colIdx}
                className={`h-3.5 animate-pulse rounded bg-[#1E2F4D] ${
                  colIdx === 1 ? 'w-4/5' : 'w-3/4'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
