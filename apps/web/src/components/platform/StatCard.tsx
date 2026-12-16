import { Card, CardBody } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card className="overflow-hidden border-t-[3px] border-t-accent">
      <CardBody className="space-y-2">
        <p className="text-sm font-semibold tracking-wide text-sage-deep">{label}</p>
        <p className="font-display text-4xl font-medium tracking-tight text-navy tabular-nums">{value}</p>
        {hint ? <p className="text-sm leading-relaxed text-fg-muted">{hint}</p> : null}
      </CardBody>
    </Card>
  );
}
