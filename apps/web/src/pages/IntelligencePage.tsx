import { AccessibilityMap } from "@/components/platform/AccessibilityMap";
import { BarList } from "@/components/platform/BarList";
import { DemoBanner } from "@/components/platform/DemoBanner";
import { StatCard } from "@/components/platform/StatCard";
import { Card, CardBody } from "@/components/ui/card";
import { appDocumentTitle } from "@/app/brand";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { usePlatform } from "@/platform/PlatformContext";
import { createId } from "@/platform/store";
import { computePlatformStats, documentedFeatureCount } from "@/platform/stats";
import { CATEGORY_LABELS, type AfricanCountryCode, type FacilityCategory } from "@/platform/types";
import { COUNTRIES } from "@/platform/countries";
import { useMemo, useState } from "react";

export function IntelligencePage() {
  const { snapshot, role, addCommitment } = usePlatform();
  useDocumentTitle(appDocumentTitle("Government intelligence"));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [country, setCountry] = useState<AfricanCountryCode | "all">("MW");
  const [category, setCategory] = useState<FacilityCategory | "all">("all");
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [progressNote, setProgressNote] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const facilities = useMemo(
    () =>
      snapshot.facilities.filter((facility) => {
        if (country !== "all" && facility.countryCode !== country) return false;
        if (category !== "all" && facility.category !== category) return false;
        return true;
      }),
    [category, country, snapshot.facilities],
  );
  const filteredSnapshot = useMemo(
    () => ({ ...snapshot, facilities }),
    [facilities, snapshot],
  );
  const stats = computePlatformStats(filteredSnapshot);
  const limitedInfo = facilities.filter((facility) => documentedFeatureCount(facility) === 0).length;
  const verified = facilities.filter((facility) => facility.provenance === "verified").length;
  const canRecord = role === "government" || role === "admin";

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-navy">Government intelligence</h1>
        <p className="max-w-3xl text-lg text-fg-muted">
          Indicators are counted from records stored in this browser, including the demonstration
          seed and anything institutions or communities add. Missing documentation is not treated
          as non-compliance, and these figures do not establish legal compliance.
        </p>
      </header>
      <DemoBanner>
        Malawi is the densest demonstration set. Other countries show sparse sample points, which
        appears here as limited information rather than a national finding.
      </DemoBanner>
      <div className="grid gap-3 sm:grid-cols-2">
        <select className="rounded-lg border border-border px-3 py-3" value={country} onChange={(event) => setCountry(event.target.value as AfricanCountryCode | "all")}>
          <option value="all">All demonstration countries</option>
          {COUNTRIES.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>
        <select className="rounded-lg border border-border px-3 py-3" value={category} onChange={(event) => setCategory(event.target.value as FacilityCategory | "all")}>
          <option value="all">All facility types</option>
          {(Object.keys(CATEGORY_LABELS) as FacilityCategory[]).map((key) => <option key={key} value={key}>{CATEGORY_LABELS[key]}</option>)}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Mapped facilities" value={stats.totalFacilities} hint="Records in the current filter." />
        <StatCard label="Registered institutions" value={stats.totalOrganisations} hint="All organisations in this browser, not only the filter." />
        <StatCard label="With documented features" value={stats.documentedFacilities} hint="At least one available, unavailable, or not-applicable status." />
        <StatCard label="Verified records" value={verified} hint="Provenance marked verified. Demonstration samples included." />
        <StatCard label="Awaiting verification" value={stats.awaitingVerification} />
        <StatCard label="Community reports" value={snapshot.reports.filter((report) => country === "all" || report.countryCode === country).length} />
        <StatCard label="Limited information" value={limitedInfo} hint="No feature has a documented available or unavailable status." />
        <StatCard label="Assessment coverage" value={`${stats.completedAssessments}`} hint={`${stats.pendingAssessments} pending, ${stats.needsUpdateAssessments} needing update in the full dataset.`} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card><CardBody><h2 className="mb-4 text-xl font-bold text-navy">Facilities by category</h2><BarList items={stats.byCategory.map((item) => ({ label: CATEGORY_LABELS[item.category], value: item.count }))} /></CardBody></Card>
        <Card><CardBody><h2 className="mb-4 text-xl font-bold text-navy">Documented features</h2><BarList items={stats.featureCoverage.map((item) => ({ label: item.label, value: item.documented, max: Math.max(stats.totalFacilities, 1) }))} /></CardBody></Card>
      </div>
      <AccessibilityMap facilities={facilities} selectedId={selectedId} countryCode={country} onSelect={setSelectedId} />
      <Card>
        <CardBody className="space-y-3">
          <h2 className="text-xl font-bold text-navy">Documented activity over time</h2>
          <p className="text-sm text-fg-muted">Dates come from stored assessments and community reports. This is a record of documentation, not a compliance trend.</p>
          <ul className="space-y-2 text-sm">
            {[
              ...snapshot.assessments.map((item) => ({
                id: item.id,
                date: item.completedAt ?? "undated",
                label: `Assessment ${item.status}`,
              })),
              ...snapshot.reports
                .filter((item) => country === "all" || item.countryCode === country)
                .map((item) => ({
                  id: item.id,
                  date: item.createdAt,
                  label: `Community report: ${item.summary}`,
                })),
            ]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 8)
              .map((item) => (
                <li key={item.id} className="flex justify-between gap-3 border-b border-border py-2">
                  <span>{item.label}</span>
                  <span className="shrink-0 text-fg-muted">{item.date}</span>
                </li>
              ))}
          </ul>
        </CardBody>
      </Card>
      <Card>
        <CardBody className="space-y-3">
          <h2 className="text-xl font-bold text-navy">Inclusion commitments</h2>
          <p className="text-sm text-fg-muted">Commitments are self-reported plans. They are not compliance findings.</p>
          <ul className="space-y-3">
            {snapshot.commitments
              .filter((item) => country === "all" || item.countryCode === country)
              .map((item) => (
                <li key={item.id} className="rounded-lg border border-border p-3">
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-sm text-fg-muted">{item.status} · due {item.dueYear}{item.demo ? " · demonstration" : ""}</p>
                  <p className="text-sm">{item.progressNote}</p>
                </li>
              ))}
          </ul>
          {canRecord ? (
            <form
              className="grid gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (title.trim().length < 4 || target.trim().length < 4) {
                  setNotice(null);
                  return;
                }
                addCommitment({
                  id: createId("com"),
                  organisationId: "government",
                  countryCode: country === "all" ? "MW" : country,
                  title: title.trim(),
                  target: target.trim(),
                  progressNote: progressNote.trim() || "Recorded. No progress update yet.",
                  status: "planned",
                  dueYear: new Date().getFullYear() + 1,
                  demo: false,
                });
                setTitle("");
                setTarget("");
                setProgressNote("");
                setNotice("Commitment saved to this browser.");
              }}
            >
              <input className="rounded-lg border border-border px-3 py-3" placeholder="Commitment title" value={title} onChange={(event) => setTitle(event.target.value)} />
              <input className="rounded-lg border border-border px-3 py-3" placeholder="Target" value={target} onChange={(event) => setTarget(event.target.value)} />
              <textarea className="rounded-lg border border-border px-3 py-3" rows={2} placeholder="Progress note" value={progressNote} onChange={(event) => setProgressNote(event.target.value)} />
              <button className="min-h-12 rounded-lg bg-primary px-5 font-semibold text-primary-fg" type="submit">Save commitment</button>
            </form>
          ) : (
            <p className="text-sm text-fg-muted">Switch the demonstration role to Government or Administrator to record a commitment.</p>
          )}
          {notice ? <p className="text-sm text-success" role="status">{notice}</p> : null}
        </CardBody>
      </Card>
    </div>
  );
}
