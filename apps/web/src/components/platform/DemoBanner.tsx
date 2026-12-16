export function DemoBanner({ children }: { children: string }) {
  return (
    <p
      className="rounded-md border border-accent/30 border-s-4 border-s-accent bg-accent-muted/70 px-4 py-3 text-sm leading-relaxed text-fg shadow-sm"
      role="note"
    >
      {children}
    </p>
  );
}
