import { COUNTRIES, countryByCode } from "@/platform/countries";
import type { AfricanCountryCode, FacilityCategory, FacilityRecord } from "@/platform/types";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/platform/types";

const CATEGORY_COLORS: Record<FacilityCategory, string> = {
  healthcare: "#1d4ed8",
  education: "#0f766e",
  government: "#0b1f3a",
  pathway: "#475569",
  transport: "#b45309",
  sanitation: "#7c3aed",
  recreation: "#047857",
  community: "#0369a1",
};

function googleEmbedUrl(facility: FacilityRecord | undefined, countryCode: AfricanCountryCode | "all"): string {
  if (facility) {
    const query = encodeURIComponent(`${facility.name}, ${facility.city}`);
    return `https://maps.google.com/maps?q=${query}&ll=${facility.lat},${facility.lng}&z=16&hl=en&output=embed`;
  }
  if (countryCode === "all") {
    return "https://maps.google.com/maps?q=Africa&z=3&hl=en&output=embed";
  }
  const country = countryByCode(countryCode);
  return `https://maps.google.com/maps?q=${encodeURIComponent(country.name)}&ll=${country.center[0]},${country.center[1]}&z=${Math.min(country.zoom, 8)}&hl=en&output=embed`;
}

export function AccessibilityMap({
  facilities,
  selectedId,
  countryCode,
  onSelect,
}: {
  facilities: FacilityRecord[];
  selectedId: string | null;
  countryCode: AfricanCountryCode | "all";
  onSelect: (id: string) => void;
}) {
  const selected = facilities.find((facility) => facility.id === selectedId) ?? facilities[0];
  const src = googleEmbedUrl(selected, countryCode);
  const mapsLink = selected
    ? `https://www.google.com/maps/search/?api=1&query=${selected.lat},${selected.lng}`
    : "https://www.google.com/maps";

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <p className="text-sm font-semibold text-navy">
          Google Maps
          {selected ? ` · ${selected.name}` : ""}
        </p>
        <a
          className="text-sm font-semibold text-primary"
          href={mapsLink}
          target="_blank"
          rel="noreferrer"
        >
          Open in Google Maps
        </a>
      </div>
      <iframe
        title={selected ? `Google Maps: ${selected.name}` : "Google Maps of Africa"}
        src={src}
        className="h-[min(70vh,32rem)] w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      {selected ? (
        <div className="grid gap-2 border-t border-border px-4 py-3 text-sm sm:grid-cols-3">
          <p>
            <span className="font-semibold">Wheelchair access: </span>
            {STATUS_LABELS[selected.features.wheelchairAccess]}
          </p>
          <p>
            <span className="font-semibold">Pathways: </span>
            {STATUS_LABELS[selected.features.accessiblePathways]}
          </p>
          <p>
            <span className="font-semibold">Roads and approaches: </span>
            {CATEGORY_LABELS[selected.category] === CATEGORY_LABELS.pathway
              ? STATUS_LABELS[selected.features.accessiblePathways]
              : "Shown on the Google map around this building"}
          </p>
        </div>
      ) : (
        <p className="px-4 py-3 text-sm text-fg-muted">No demonstration buildings match this view.</p>
      )}
      {facilities.length > 0 ? (
        <div className="flex gap-2 overflow-x-auto border-t border-border px-3 py-3">
          {facilities.map((facility) => (
            <button
              key={facility.id}
              type="button"
              className="min-h-12 shrink-0 rounded-lg border px-3 text-left text-sm font-semibold"
              style={{
                borderColor: facility.id === selected?.id ? CATEGORY_COLORS[facility.category] : undefined,
              }}
              onClick={() => onSelect(facility.id)}
            >
              {facility.name}
              <span className="mt-0.5 block text-xs font-medium text-fg-muted">
                {facility.city} · {STATUS_LABELS[facility.features.wheelchairAccess]}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function MapLegend() {
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {(Object.keys(CATEGORY_COLORS) as FacilityCategory[]).map((category) => (
        <li key={category} className="flex items-center gap-2 text-sm text-fg">
          <span
            className="size-3 shrink-0 rounded-full"
            style={{ background: CATEGORY_COLORS[category] }}
            aria-hidden
          />
          {CATEGORY_LABELS[category]}
        </li>
      ))}
    </ul>
  );
}
