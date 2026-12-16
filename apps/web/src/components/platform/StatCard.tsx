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
    <Card>
      <CardBody className="space-y-1">
        <p className="text-sm font-semibold text-fg-muted">{label}</p>
        <p className="text-3xl font-normal tracking-tight text-navy tabular-nums">{value}</p>
        {hint ? <p className="text-sm leading-relaxed text-fg-muted">{hint}</p> : null}
      </CardBody>
    </Card>
  );
}
