import { BarList } from "@/components/platform/BarList";
import { DemoBanner } from "@/components/platform/DemoBanner";
import { Card, CardBody } from "@/components/ui/card";
import { appDocumentTitle } from "@/app/brand";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { COUNTRIES } from "@/platform/countries";
import { downloadText, rowsToCsv } from "@/platform/export";
import { usePlatform } from "@/platform/PlatformContext";
import { documentedFeatureCount } from "@/platform/stats";
import {
  CATEGORY_LABELS,
  FEATURE_LABELS,
  type AccessibilityFeatureKey,
  type AfricanCountryCode,
  type DataProvenance,
  type FacilityCategory,
} from "@/platform/types";
import { useMemo, useState } from "react";

export function ReportsPage() {
  const { snapshot, role } = usePlatform();
  useDocumentTitle(appDocumentTitle("Accessibility reports"));
  const [country, setCountry] = useState<AfricanCountryCode | "all">("MW");
  const [region, setRegion] = useState("all");
  const [category, setCategory] = useState<FacilityCategory | "all">("all");
  const [feature, setFeature] = useState<AccessibilityFeatureKey | "all">("all");
  const [provenance, setProvenance] = useState<DataProvenance | "all">("all");
  const [from, setFrom] = useState("2026-01-01");
  const [to, setTo] = useState("2026-12-31");

  const regions = useMemo(
    () => [...new Set(snapshot.facilities.map((facility) => facility.region))].sort(),
    [snapshot.facilities],
  );
  const rows = useMemo(
    () =>
      snapshot.facilities.filter((facility) => {
        if (country !== "all" && facility.countryCode !== country) return false;
        if (region !== "all" && facility.region !== region) return false;
        if (category !== "all" && facility.category !== category) return false;
        if (provenance !== "all" && facility.provenance !== provenance) return false;
        if (facility.lastUpdated < from || facility.lastUpdated > to) return false;
        if (feature !== "all" && facility.features[feature] === "not-assessed") return false;
        return true;
      }),
    [category, country, feature, from, provenance, region, snapshot.facilities, to],
  );
  const canExport = role === "government" || role === "admin";
  const available = feature === "all" ? 0 : rows.filter((facility) => facility.features[feature] === "available").length;
  const unavailable = feature === "all" ? 0 : rows.filter((facility) => facility.features[feature] === "unavailable").length;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-navy">Accessibility reports</h1>
        <p className="max-w-3xl text-lg text-fg-muted">
          This report is calculated from stored facility records. It describes documentation, not legal compliance.
        </p>
      </header>
      <DemoBanner>Government and administrator demonstration roles can download the filtered table.</DemoBanner>
      <div className="grid gap-3 md:grid-cols-3">
        <select className="rounded-lg border border-border px-3 py-3" value={country} onChange={(event) => setCountry(event.target.value as AfricanCountryCode | "all")}>
          <option value="all">All countries</option>
          {COUNTRIES.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>
        <select className="rounded-lg border border-border px-3 py-3" value={region} onChange={(event) => setRegion(event.target.value)}>
          <option value="all">All regions</option>
          {regions.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select className="rounded-lg border border-border px-3 py-3" value={category} onChange={(event) => setCategory(event.target.value as FacilityCategory | "all")}>
          <option value="all">All categories</option>
          {(Object.keys(CATEGORY_LABELS) as FacilityCategory[]).map((key) => <option key={key} value={key}>{CATEGORY_LABELS[key]}</option>)}
        </select>
        <select className="rounded-lg border border-border px-3 py-3" value={feature} onChange={(event) => setFeature(event.target.value as AccessibilityFeatureKey | "all")}>
          <option value="all">All features</option>
          {(Object.keys(FEATURE_LABELS) as AccessibilityFeatureKey[]).map((key) => <option key={key} value={key}>{FEATURE_LABELS[key]}</option>)}
        </select>
        <select className="rounded-lg border border-border px-3 py-3" value={provenance} onChange={(event) => setProvenance(event.target.value as DataProvenance | "all")}>
          <option value="all">All verification statuses</option>
          <option value="verified">Verified</option>
          <option value="organisation-submitted">Organisation submitted</option>
          <option value="community-reported">Community reported</option>
          <option value="pending-verification">Pending verification</option>
        </select>
        <div className="grid grid-cols-2 gap-2">
          <input type="date" className="rounded-lg border border-border px-3 py-3" value={from} onChange={(event) => setFrom(event.target.value)} />
          <input type="date" className="rounded-lg border border-border px-3 py-3" value={to} onChange={(event) => setTo(event.target.value)} />
        </div>
      </div>
      <Card>
        <CardBody className="space-y-4">
          <h2 className="text-xl font-bold text-navy">{rows.length} facilities in this report</h2>
          <BarList
            items={[
              { label: "Records in filter", value: rows.length },
              { label: "With any documented feature", value: rows.filter((item) => documentedFeatureCount(item) > 0).length },
              { label: feature === "all" ? "Feature filter off" : `${FEATURE_LABELS[feature]} available`, value: feature === "all" ? 0 : available },
              { label: feature === "all" ? "Unavailable (select a feature)" : `${FEATURE_LABELS[feature]} unavailable`, value: feature === "all" ? 0 : unavailable },
            ]}
          />
          {canExport ? (
            <button
              type="button"
              className="min-h-12 rounded-lg bg-primary px-4 font-semibold text-primary-fg"
              onClick={() => {
                const exportRows = rows.map((facility) => ({
                  name: facility.name,
                  city: facility.city,
                  region: facility.region,
                  category: CATEGORY_LABELS[facility.category],
                  provenance: facility.provenance,
                  updated: facility.lastUpdated,
                  selectedFeature: feature === "all" ? "" : facility.features[feature],
                }));
                downloadText("accessphere-report.csv", rowsToCsv(exportRows), "text/csv");
              }}
            >
              Download report CSV
            </button>
          ) : (
            <p className="text-sm text-fg-muted">Switch to the Government or Administrator demonstration role to download this report. The public dataset is available under Open Accessibility Data.</p>
          )}
        </CardBody>
      </Card>
      <ul className="space-y-2">
        {rows.map((facility) => (
          <li key={facility.id} className="rounded-lg border border-border bg-surface px-4 py-3 text-sm">
            <span className="font-semibold">{facility.name}</span>
            <span className="text-fg-muted"> · {facility.city}, {facility.region} · {facility.provenance} · updated {facility.lastUpdated}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
