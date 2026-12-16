import { DemoBanner } from "@/components/platform/DemoBanner";
import { Card, CardBody } from "@/components/ui/card";
import { appDocumentTitle } from "@/app/brand";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { COUNTRIES } from "@/platform/countries";
import { usePlatform } from "@/platform/PlatformContext";
import { createId } from "@/platform/store";
import {
  CATEGORY_LABELS,
  type AfricanCountryCode,
  type ContributionKind,
  type FacilityCategory,
} from "@/platform/types";
import { useState } from "react";

const KINDS: { id: ContributionKind; label: string }[] = [
  { id: "barrier", label: "Accessibility barrier" },
  { id: "missing-facility", label: "Missing facility information" },
  { id: "pathway", label: "Inaccessible road or pathway" },
  { id: "new-facility", label: "Suggest a facility to map" },
  { id: "record-update", label: "Update an existing record" },
];

export function CommunityPage() {
  const { snapshot, role, addReport, reviewReportStatus } = usePlatform();
  useDocumentTitle(appDocumentTitle("Community contributions"));
  const [kind, setKind] = useState<ContributionKind>("barrier");
  const [facilityId, setFacilityId] = useState("");
  const [countryCode, setCountryCode] = useState<AfricanCountryCode>("MW");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [category, setCategory] = useState<FacilityCategory>("pathway");
  const [proposedName, setProposedName] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [summary, setSummary] = useState("");
  const [detail, setDetail] = useState("");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canReview = role === "admin";

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-navy">Community contributions</h1>
        <p className="max-w-3xl text-lg text-fg-muted">
          Report barriers, missing facilities, and updates. Reports stay pending until an
          administrator reviews them. Personal contact details are not collected on this form.
        </p>
      </header>
      <DemoBanner>
        Demonstration review is available when the sidebar role is Administrator. Approving a
        located suggestion adds it to the map. It is not an independent accessibility certification.
      </DemoBanner>

      <Card>
        <CardBody>
          <form
            className="grid gap-3 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              setError(null);
              setMessage(null);
              if (summary.trim().length < 8 || detail.trim().length < 8 || !city.trim()) {
                setError("Add a city, a short summary, and a description of at least 8 characters.");
                return;
              }
              const needsLocation = kind === "new-facility" || kind === "pathway" || kind === "missing-facility";
              const latitude = lat.trim() ? Number(lat) : null;
              const longitude = lng.trim() ? Number(lng) : null;
              if (needsLocation && (latitude === null || longitude === null || Number.isNaN(latitude) || Number.isNaN(longitude))) {
                setError("This report type needs a latitude and longitude so it can be mapped after review.");
                return;
              }
              if (latitude !== null && (latitude < -35 || latitude > 38 || longitude === null || longitude < -20 || longitude > 55)) {
                setError("Coordinates should fall within Africa for this prototype.");
                return;
              }
              addReport({
                id: createId("rep"),
                facilityId: facilityId || null,
                countryCode,
                city: city.trim(),
                region: region.trim(),
                category,
                summary: summary.trim(),
                detail: detail.trim(),
                reporterRole: "community",
                status: "pending-verification",
                createdAt: new Date().toISOString().slice(0, 10),
                demo: false,
                kind,
                proposedName: proposedName.trim() || undefined,
                address: address.trim() || undefined,
                lat: latitude,
                lng: longitude,
                evidenceNote: evidenceNote.trim() || undefined,
              });
              setSummary("");
              setDetail("");
              setEvidenceNote("");
              setMessage("Report saved to the review queue. It is not public verification.");
            }}
          >
            <label className="text-sm font-semibold">
              Contribution type
              <select className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={kind} onChange={(event) => setKind(event.target.value as ContributionKind)}>
                {KINDS.map((item) => (
                  <option key={item.id} value={item.id}>{item.label}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Existing facility, if any
              <select className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={facilityId} onChange={(event) => setFacilityId(event.target.value)}>
                <option value="">Not linked to a mapped facility</option>
                {snapshot.facilities.map((facility) => (
                  <option key={facility.id} value={facility.id}>{facility.name}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Country
              <select className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={countryCode} onChange={(event) => setCountryCode(event.target.value as AfricanCountryCode)}>
                {COUNTRIES.map((country) => (
                  <option key={country.code} value={country.code}>{country.name}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Category
              <select className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={category} onChange={(event) => setCategory(event.target.value as FacilityCategory)}>
                {(Object.keys(CATEGORY_LABELS) as FacilityCategory[]).map((key) => (
                  <option key={key} value={key}>{CATEGORY_LABELS[key]}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              City
              <input required className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={city} onChange={(event) => setCity(event.target.value)} />
            </label>
            <label className="text-sm font-semibold">
              Region or district
              <input className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={region} onChange={(event) => setRegion(event.target.value)} />
            </label>
            <label className="text-sm font-semibold">
              Suggested facility name
              <input className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={proposedName} onChange={(event) => setProposedName(event.target.value)} />
            </label>
            <label className="text-sm font-semibold">
              Address
              <input className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={address} onChange={(event) => setAddress(event.target.value)} />
            </label>
            <label className="text-sm font-semibold">
              Latitude
              <input className="mt-1 w-full rounded-lg border border-border px-3 py-3" inputMode="decimal" value={lat} onChange={(event) => setLat(event.target.value)} />
            </label>
            <label className="text-sm font-semibold">
              Longitude
              <input className="mt-1 w-full rounded-lg border border-border px-3 py-3" inputMode="decimal" value={lng} onChange={(event) => setLng(event.target.value)} />
            </label>
            <label className="text-sm font-semibold md:col-span-2">
              Summary
              <input required className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={summary} onChange={(event) => setSummary(event.target.value)} />
            </label>
            <label className="text-sm font-semibold md:col-span-2">
              Description
              <textarea required rows={3} className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={detail} onChange={(event) => setDetail(event.target.value)} />
            </label>
            <label className="text-sm font-semibold md:col-span-2">
              Supporting evidence note
              <textarea rows={2} className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={evidenceNote} onChange={(event) => setEvidenceNote(event.target.value)} placeholder="What was observed. Do not include private contact details." />
            </label>
            <div className="md:col-span-2">
              <button type="submit" className="min-h-12 rounded-lg bg-primary px-5 font-semibold text-primary-fg">
                Submit contribution
              </button>
              {error ? <p className="mt-2 text-sm text-danger" role="alert">{error}</p> : null}
              {message ? <p className="mt-2 text-sm text-success" role="status">{message}</p> : null}
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardBody className="space-y-4">
          <h2 className="text-xl font-bold text-navy">Review queue</h2>
          {!canReview ? (
            <p className="text-sm text-fg-muted">
              Switch the demonstration role to Administrator to confirm, request a correction, or reject a submission.
            </p>
          ) : null}
          <ul className="space-y-4">
            {snapshot.reports.map((report) => (
              <li key={report.id} className="rounded-lg border border-border p-3">
                <p className="font-semibold">{report.summary}</p>
                <p className="text-sm text-fg-muted">
                  {report.city} · {report.status} · {report.kind ?? "report"} · {report.createdAt}
                  {report.demo ? " · demonstration" : ""}
                </p>
                <p className="mt-1 text-sm">{report.detail}</p>
                {canReview && report.status === "pending-verification" ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className="min-h-10 rounded-md bg-primary px-3 text-sm font-semibold text-primary-fg" onClick={() => reviewReportStatus(report.id, "verified")}>
                      Approve
                    </button>
                    <button type="button" className="min-h-10 rounded-md border border-border px-3 text-sm font-semibold" onClick={() => reviewReportStatus(report.id, "correction-requested")}>
                      Request correction
                    </button>
                    <button type="button" className="min-h-10 rounded-md border border-danger px-3 text-sm font-semibold text-danger" onClick={() => reviewReportStatus(report.id, "rejected")}>
                      Reject
                    </button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
