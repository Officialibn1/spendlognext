const WIDTHS = ['w-3/4', 'w-2/3', 'w-5/6', 'w-1/2', 'w-4/5'];

export default function SkeletonCard({ lines = 3, height = 'h-4' }) {
  return (
    <div className="bg-[#1E293B] rounded-2xl p-4 shadow-lg animate-pulse">
      <div className={`${height} bg-slate-700 rounded-lg mb-3 w-3/4`} />
      {Array.from({ length: lines - 1 }).map((_, i) => (
        <div
          key={i}
          className={`h-3 bg-slate-700/70 rounded-lg mb-2 ${WIDTHS[i % WIDTHS.length]}`}
        />
      ))}
    </div>
  );
}

export function SkeletonList({ count = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-[#1E293B] rounded-2xl p-4 shadow-lg animate-pulse flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-700 rounded-full shrink-0" />
          <div className="flex-1">
            <div className="h-3 bg-slate-700 rounded w-2/3 mb-2" />
            <div className="h-2 bg-slate-700/70 rounded w-1/3" />
          </div>
          <div className="h-4 bg-slate-700 rounded w-16" />
        </div>
      ))}
    </div>
  );
}
