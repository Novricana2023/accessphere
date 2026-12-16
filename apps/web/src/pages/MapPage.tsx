import { AccessibilityMap, MapLegend } from "@/components/platform/AccessibilityMap";
import { DemoBanner } from "@/components/platform/DemoBanner";
import { FacilityDetails } from "@/components/platform/FacilityDetails";
import { Card, CardBody } from "@/components/ui/card";
import { appDocumentTitle } from "@/app/brand";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { COUNTRIES } from "@/platform/countries";
import { usePlatform } from "@/platform/PlatformContext";
import { createId } from "@/platform/store";
import {
  CATEGORY_LABELS,
  type AfricanCountryCode,
  type FacilityCategory,
  type FacilityRecord,
} from "@/platform/types";
import { useMemo, useState } from "react";

export function MapPage() {
  const { snapshot, addReport } = usePlatform();
  useDocumentTitle(appDocumentTitle("Accessibility map"));
  const [country, setCountry] = useState<AfricanCountryCode | "all">("MW");
  const [category, setCategory] = useState<FacilityCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [wheelchairOnly, setWheelchairOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>("fac-kch-main");
  const [view, setView] = useState<"map" | "list">("map");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSummary, setReportSummary] = useState("");

  const filtered = useMemo(() => {
    return snapshot.facilities.filter((facility) => {
      if (country !== "all" && facility.countryCode !== country) {
        return false;
      }
      if (category !== "all" && facility.category !== category) {
        return false;
      }
      if (wheelchairOnly && facility.features.wheelchairAccess !== "available") {
        return false;
      }
      if (query.trim()) {
        const haystack = `${facility.name} ${facility.city} ${facility.address}`.toLowerCase();
        if (!haystack.includes(query.trim().toLowerCase())) {
          return false;
        }
      }
      return true;
    });
  }, [category, country, query, snapshot.facilities, wheelchairOnly]);

  const selected: FacilityRecord | undefined =
    filtered.find((item) => item.id === selectedId) ?? filtered[0];

  return (
    <div className="space-y-8">
      <header className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end">
        <h1>Accessibility map</h1>
        <p className="max-w-xl text-lg text-fg-muted lg:pb-1">
          Interactive map of demonstration public facilities across selected African countries.
          Malawi is the primary demonstration environment. Other countries show sample points only.
        </p>
      </header>
      <DemoBanner>
        This map does not represent nationwide coverage. Undocumented features are not treated as
        unavailable.
      </DemoBanner>

      <div className="grid gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm md:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-semibold">
          Country
          <select
            className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-3"
            value={country}
            onChange={(event) => setCountry(event.target.value as AfricanCountryCode | "all")}
          >
            <option value="all">All demonstration countries</option>
            {COUNTRIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Category
          <select
            className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-3"
            value={category}
            onChange={(event) => setCategory(event.target.value as FacilityCategory | "all")}
          >
            <option value="all">All categories</option>
            {(Object.keys(CATEGORY_LABELS) as FacilityCategory[]).map((key) => (
              <option key={key} value={key}>
                {CATEGORY_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Search
          <input
            className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-3"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Country, city, or facility"
          />
        </label>
        <label className="flex items-end gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={wheelchairOnly}
            onChange={(event) => setWheelchairOnly(event.target.checked)}
          />
          Wheelchair access documented as available
        </label>
      </div>

      <div className="flex gap-2" role="group" aria-label="Map or list">
        <button
          type="button"
          className={`min-h-12 rounded-md border px-4 font-semibold transition-colors ${view === "map" ? "border-primary bg-primary text-primary-fg shadow-sm" : "border-border-strong bg-surface text-fg"}`}
          onClick={() => setView("map")}
          aria-pressed={view === "map"}
        >
          Map view
        </button>
        <button
          type="button"
          className={`min-h-12 rounded-md border px-4 font-semibold transition-colors ${view === "list" ? "border-primary bg-primary text-primary-fg shadow-sm" : "border-border-strong bg-surface text-fg"}`}
          onClick={() => setView("list")}
          aria-pressed={view === "list"}
        >
          List view
        </button>
      </div>
      {view === "map" ? (
        <AccessibilityMap
          facilities={filtered}
          selectedId={selected?.id ?? null}
          countryCode={country}
          onSelect={setSelectedId}
        />
      ) : (
        <p className="text-sm text-fg-muted">{filtered.length} facilities in the list below.</p>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <Card>
          <CardBody>
            {selected ? (
              <FacilityDetails
                facility={selected}
                onReport={() => setReportOpen(true)}
              />
            ) : (
              <p className="text-fg-muted">No facilities match these filters.</p>
            )}
            {reportOpen && selected ? (
              <form
                className="mt-4 space-y-3 border-t border-border pt-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!reportSummary.trim()) {
                    return;
                  }
                  addReport({
                    id: createId("rep"),
                    facilityId: selected.id,
                    countryCode: selected.countryCode,
                    city: selected.city,
                    category: selected.category,
                    summary: reportSummary.trim(),
                    detail: "Submitted from the accessibility map. Pending verification.",
                    reporterRole: "community",
                    status: "pending-verification",
                    createdAt: new Date().toISOString().slice(0, 10),
                    demo: false,
                  });
                  setReportSummary("");
                  setReportOpen(false);
                }}
              >
                <label className="block text-sm font-semibold">
                  What is missing or incorrect?
                  <textarea
                    required
                    className="mt-1 w-full rounded-lg border border-border px-3 py-2"
                    rows={3}
                    value={reportSummary}
                    onChange={(event) => setReportSummary(event.target.value)}
                  />
                </label>
                <button
                  type="submit"
                  className="min-h-12 rounded-lg bg-primary px-4 font-semibold text-primary-fg"
                >
                  Submit for review
                </button>
              </form>
            ) : null}
          </CardBody>
        </Card>
        <div className="space-y-4">
          <Card>
            <CardBody className="space-y-3">
              <h2 className="font-bold text-navy">Legend</h2>
              <MapLegend />
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <h2 className="mb-3 font-bold text-navy">Mapped facilities</h2>
              <ul className="max-h-80 space-y-2 overflow-y-auto">
                {filtered.map((facility) => (
                  <li key={facility.id}>
                    <button
                      type="button"
                      className={`w-full rounded-md border-s-2 px-3 py-2 text-left text-sm transition-colors ${facility.id === selected?.id ? "border-accent bg-accent-muted" : "border-transparent hover:bg-surface-hover"}`}
                      onClick={() => setSelectedId(facility.id)}
                    >
                      <span className="font-semibold">{facility.name}</span>
                      <span className="mt-0.5 block text-fg-muted">
                        {facility.city} · {CATEGORY_LABELS[facility.category]}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
