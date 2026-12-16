import { countryByCode } from "@/platform/countries";
import type { AfricanCountryCode, FacilityCategory, FacilityRecord } from "@/platform/types";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/platform/types";

const CATEGORY_COLORS: Record<FacilityCategory, string> = {
  healthcare: "#1f6b5a",
  education: "#3e5344",
  government: "#1b3328",
  pathway: "#6b6256",
  transport: "#8f4e32",
  sanitation: "#4d6270",
  recreation: "#4f7a3e",
  community: "#7a5b3a",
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
    <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-md">
      <div className="flex flex-wrap items-end justify-between gap-3 bg-navy px-4 py-3 text-primary-fg">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-sage uppercase">Google Maps</p>
          <p className="font-display text-lg font-medium leading-snug">
            {selected ? selected.name : "Demonstration coverage"}
          </p>
        </div>
        <a
          className="text-sm font-semibold text-primary-fg underline decoration-accent underline-offset-4"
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
        className="h-[min(72vh,40rem)] w-full border-0 bg-sage"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      {selected ? (
        <div className="grid gap-3 border-t border-border bg-surface-inset px-4 py-4 text-sm sm:grid-cols-3">
          <p>
            <span className="block text-xs font-semibold tracking-wide text-sage-deep uppercase">Wheelchair access</span>
            <span className="mt-1 block font-semibold text-fg">{STATUS_LABELS[selected.features.wheelchairAccess]}</span>
          </p>
          <p>
            <span className="block text-xs font-semibold tracking-wide text-sage-deep uppercase">Pathways</span>
            <span className="mt-1 block font-semibold text-fg">{STATUS_LABELS[selected.features.accessiblePathways]}</span>
          </p>
          <p>
            <span className="block text-xs font-semibold tracking-wide text-sage-deep uppercase">Roads and approaches</span>
            <span className="mt-1 block font-semibold text-fg">
              {CATEGORY_LABELS[selected.category] === CATEGORY_LABELS.pathway
                ? STATUS_LABELS[selected.features.accessiblePathways]
                : "Shown on the Google map around this building"}
            </span>
          </p>
        </div>
      ) : (
        <p className="px-4 py-3 text-sm text-fg-muted">No demonstration buildings match this view.</p>
      )}
      {facilities.length > 0 ? (
        <div className="flex gap-2 overflow-x-auto border-t border-border bg-surface px-3 py-3">
          {facilities.map((facility) => {
            const active = facility.id === selected?.id;
            return (
              <button
                key={facility.id}
                type="button"
                className={`min-h-12 shrink-0 rounded-md border px-3 text-left text-sm font-semibold shadow-sm transition-colors ${active ? "bg-accent-muted" : "bg-surface-raised"}`}
                style={{
                  borderColor: active ? CATEGORY_COLORS[facility.category] : undefined,
                }}
                onClick={() => onSelect(facility.id)}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: CATEGORY_COLORS[facility.category] }}
                    aria-hidden
                  />
                  {facility.name}
                </span>
                <span className="mt-0.5 block text-xs font-medium text-fg-muted">
                  {facility.city} · {STATUS_LABELS[facility.features.wheelchairAccess]}
                </span>
              </button>
            );
          })}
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
            className="size-2.5 shrink-0 rounded-full ring-2 ring-sage"
            style={{ background: CATEGORY_COLORS[category] }}
            aria-hidden
          />
          {CATEGORY_LABELS[category]}
        </li>
      ))}
    </ul>
  );
}
