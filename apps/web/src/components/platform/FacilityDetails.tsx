import { Link } from "react-router-dom";
import { FeatureStatusBadge } from "@/components/platform/FeatureStatusBadge";
import { COUNTRIES } from "@/platform/countries";
import {
  CATEGORY_LABELS,
  FEATURE_LABELS,
  PROVENANCE_LABELS,
  type AccessibilityFeatureKey,
  type FacilityRecord,
} from "@/platform/types";

const FEATURE_KEYS = Object.keys(FEATURE_LABELS) as AccessibilityFeatureKey[];

export function FacilityDetails({
  facility,
  onReport,
}: {
  facility: FacilityRecord;
  onReport?: () => void;
}) {
  const country = COUNTRIES.find((item) => item.code === facility.countryCode)?.name;
  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          {CATEGORY_LABELS[facility.category]}
        </p>
        <h2 className="text-xl font-bold text-navy">{facility.name}</h2>
        <p className="text-sm text-fg-muted">
          {facility.address}. {facility.city}, {facility.region}, {country}.
        </p>
      </header>
      {facility.demo ? (
        <p className="text-sm font-medium text-warning">Demonstration data. Not a complete inventory.</p>
      ) : null}
      <p className="text-sm leading-relaxed text-fg">{facility.description}</p>
      <p className="text-sm text-fg-muted">
        Source: {PROVENANCE_LABELS[facility.provenance]}. Last updated {facility.lastUpdated}.
      </p>
      <p className="text-sm text-fg-muted">{facility.notes}</p>
      <ul className="space-y-2">
        {FEATURE_KEYS.map((key) => (
          <li key={key} className="flex items-start justify-between gap-3">
            <span className="text-sm text-fg">{FEATURE_LABELS[key]}</span>
            <FeatureStatusBadge status={facility.features[key]} />
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Link
          to={`/facilities/${facility.id}`}
          className="inline-flex min-h-12 items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold text-fg no-underline"
        >
          Open facility page
        </Link>
        {onReport ? (
          <button
            type="button"
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-fg"
            onClick={onReport}
          >
            Report missing or incorrect information
          </button>
        ) : null}
      </div>
    </article>
  );
}
