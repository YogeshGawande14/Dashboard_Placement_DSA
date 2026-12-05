export function TrackProgress({
  title,
  completed,
  total,
  percent,
}: {
  title: string;
  completed: number;
  total: number;
  percent: number;
}) {
  return (
    <div className="space-y-2" aria-label={`${title} progress`}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-medium">{title}</span>
        <span className="font-mono text-xs text-primary">
          {completed}/{total} · {percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`${title} completion`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full bg-primary transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
