import { cn } from "@/lib/utils";
import { STATUS_LABELS, type FeatureStatus } from "@/platform/types";

const TONES: Record<FeatureStatus, string> = {
  available: "bg-success-bg text-success border-success-border",
  unavailable: "bg-danger-bg text-danger border-danger-border",
  "not-documented": "bg-surface-inset text-fg-muted border-border",
  "pending-verification": "bg-warning-bg text-warning border-warning-border",
  "not-applicable": "bg-surface-inset text-fg-subtle border-border",
  "not-assessed": "bg-navy-muted text-navy border-border",
};

export function FeatureStatusBadge({ status }: { status: FeatureStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md border px-2 py-1 text-xs font-semibold",
        TONES[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
