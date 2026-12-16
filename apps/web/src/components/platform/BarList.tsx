export function BarList({
  items,
}: {
  items: { label: string; value: number; max?: number }[];
}) {
  const max = Math.max(1, ...items.map((item) => item.max ?? item.value));
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.label}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="font-medium text-fg">{item.label}</span>
            <span className="tabular-nums text-fg-muted">{item.value}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-bg-subtle">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.round((item.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
