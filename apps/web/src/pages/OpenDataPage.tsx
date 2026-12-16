import { DemoBanner } from "@/components/platform/DemoBanner";
import { Card, CardBody } from "@/components/ui/card";
import { appDocumentTitle } from "@/app/brand";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { COUNTRIES } from "@/platform/countries";
import { downloadText, publicFacilityRows, rowsToCsv } from "@/platform/export";
import { usePlatform } from "@/platform/PlatformContext";
import { CATEGORY_LABELS, PROVENANCE_LABELS, type AfricanCountryCode, type FacilityCategory } from "@/platform/types";
import { useMemo, useState } from "react";

export function OpenDataPage() {
  const { snapshot } = usePlatform();
  useDocumentTitle(appDocumentTitle("Open accessibility data"));
  const [country, setCountry] = useState<AfricanCountryCode | "all">("all");
  const [category, setCategory] = useState<FacilityCategory | "all">("all");
  const rows = useMemo(
    () => publicFacilityRows(snapshot, { country, category }),
    [category, country, snapshot],
  );
  const updated = rows.reduce((latest, row) => (row.lastUpdated > latest ? row.lastUpdated : latest), "");

  function exportRows(kind: "csv" | "json") {
    if (rows.length === 0) {
      return;
    }
    if (kind === "json") {
      downloadText("accessphere-public-facilities.json", JSON.stringify(rows, null, 2), "application/json");
      return;
    }
    downloadText("accessphere-public-facilities.csv", rowsToCsv(rows), "text/csv");
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-navy">Open accessibility data</h1>
        <p className="max-w-3xl text-lg text-fg-muted">
          Public facility records only. Contact emails, phone numbers, and private notes are excluded.
          Downloads are generated from the records currently stored in this browser.
        </p>
      </header>
      <DemoBanner>
        Most seed records are demonstration data. Provenance shows whether a row is organisation-submitted,
        community-reported, pending, or marked verified in this prototype.
      </DemoBanner>
      <div className="grid gap-3 sm:grid-cols-2">
        <select className="rounded-lg border border-border px-3 py-3" value={country} onChange={(event) => setCountry(event.target.value as AfricanCountryCode | "all")}>
          <option value="all">All countries</option>
          {COUNTRIES.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>
        <select className="rounded-lg border border-border px-3 py-3" value={category} onChange={(event) => setCategory(event.target.value as FacilityCategory | "all")}>
          <option value="all">All categories</option>
          {(Object.keys(CATEGORY_LABELS) as FacilityCategory[]).map((key) => <option key={key} value={key}>{CATEGORY_LABELS[key]}</option>)}
        </select>
      </div>
      <Card>
        <CardBody className="space-y-2">
          <h2 className="text-xl font-bold text-navy">Public facilities dataset</h2>
          <p className="text-sm text-fg-muted">Source: Accessphere demonstration store in this browser. Records: {rows.length}. Latest update: {updated || "none"}.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="min-h-12 rounded-lg bg-primary px-4 font-semibold text-primary-fg" disabled={rows.length === 0} onClick={() => exportRows("csv")}>Download CSV</button>
            <button type="button" className="min-h-12 rounded-lg border border-border px-4 font-semibold" disabled={rows.length === 0} onClick={() => exportRows("json")}>Download JSON</button>
          </div>
        </CardBody>
      </Card>
      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-surface-inset">
            <tr>
              <th className="px-3 py-2">Facility</th>
              <th className="px-3 py-2">Country</th>
              <th className="px-3 py-2">Category</th>
              <th className="px-3 py-2">Provenance</th>
              <th className="px-3 py-2">Updated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-border">
                <td className="px-3 py-2">{row.name}{row.demonstration ? " (demo)" : ""}</td>
                <td className="px-3 py-2">{row.country}</td>
                <td className="px-3 py-2">{row.category}</td>
                <td className="px-3 py-2">{row.provenance}</td>
                <td className="px-3 py-2">{row.lastUpdated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-fg-muted">Statuses use the same labels as the map, including {Object.values(PROVENANCE_LABELS).join(", ")}.</p>
    </div>
  );
}
