export function DemoBanner({ children }: { children: string }) {
  return (
    <p
      className="rounded-lg border border-warning-border bg-warning-bg px-4 py-3 text-sm font-medium leading-relaxed text-fg"
      role="note"
    >
      {children}
    </p>
  );
}
