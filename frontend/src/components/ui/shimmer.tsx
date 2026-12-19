type Props = {
  className?: string;
};

export function Shimmer({ className = "" }: Props) {
  return <div className={`shimmer rounded-lg ${className}`} aria-hidden />;
}

export function ShimmerCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <Shimmer className="h-3 w-20" />
      <Shimmer className="mt-3 h-7 w-28" />
      <div className="mt-4 space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <Shimmer
            key={i}
            className={`h-3 ${i === lines - 1 ? "w-2/3" : "w-full"}`}
          />
        ))}
      </div>
    </div>
  );
}

export function ShimmerLine({ className = "" }: { className?: string }) {
  return <Shimmer className={`h-4 ${className}`} />;
}
