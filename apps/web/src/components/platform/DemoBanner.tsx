export function DemoBanner({ children }: { children: string }) {
  return (
    <p
      className="border-s-4 border-accent bg-surface px-4 py-3 text-sm leading-relaxed text-fg"
      role="note"
    >
      {children}
    </p>
  );
}
