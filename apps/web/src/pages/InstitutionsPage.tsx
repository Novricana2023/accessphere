import { DemoBanner } from "@/components/platform/DemoBanner";
import { FeatureStatusBadge } from "@/components/platform/FeatureStatusBadge";
import { StatCard } from "@/components/platform/StatCard";
import { Card, CardBody } from "@/components/ui/card";
import { appDocumentTitle } from "@/app/brand";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { COUNTRIES } from "@/platform/countries";
import { usePlatform } from "@/platform/PlatformContext";
import { createId } from "@/platform/store";
import {
  CATEGORY_LABELS,
  EMPTY_FEATURES,
  FEATURE_LABELS,
  STATUS_LABELS,
  type AccessibilityFeatureKey,
  type AccessibilityFeatures,
  type AfricanCountryCode,
  type FacilityCategory,
  type FeatureStatus,
  type OrganisationType,
} from "@/platform/types";
import { useMemo, useState } from "react";

const ORG_TYPES: { id: OrganisationType; label: string }[] = [
  { id: "hospital", label: "Hospital" },
  { id: "school", label: "School" },
  { id: "university", label: "University" },
  { id: "government", label: "Government institution" },
  { id: "local-authority", label: "Local authority" },
  { id: "ngo", label: "NGO" },
  { id: "disability-organisation", label: "Disability organisation" },
  { id: "other", label: "Other public-service provider" },
];

const FEATURE_KEYS = Object.keys(FEATURE_LABELS) as AccessibilityFeatureKey[];

export function InstitutionsPage() {
  const {
    snapshot,
    role,
    activeOrganisationId,
    setActiveOrganisationId,
    addOrganisation,
    saveOrganisation,
    addFacility,
    saveAssessment,
  } = usePlatform();
  useDocumentTitle(appDocumentTitle("Institutional dashboard"));

  const manageable = snapshot.organisations.filter((organisation) =>
    role === "admin" ? true : organisation.id === activeOrganisationId,
  );
  const active =
    manageable.find((organisation) => organisation.id === activeOrganisationId) ?? manageable[0] ?? null;
  const facilities = snapshot.facilities.filter((facility) =>
    active ? facility.organisationId === active.id : false,
  );
  const assessments = snapshot.assessments.filter((assessment) =>
    active ? assessment.organisationId === active.id : false,
  );

  const [profile, setProfile] = useState({
    name: "",
    type: "hospital" as OrganisationType,
    countryCode: "MW" as AfricanCountryCode,
    region: "",
    city: "",
    address: "",
    contactEmail: "",
    contactPhone: "",
    website: "",
    description: "",
  });
  const [facilityName, setFacilityName] = useState("");
  const [facilityCategory, setFacilityCategory] = useState<FacilityCategory>("healthcare");
  const [facilityCity, setFacilityCity] = useState("");
  const [facilityAddress, setFacilityAddress] = useState("");
  const [facilityLat, setFacilityLat] = useState("");
  const [facilityLng, setFacilityLng] = useState("");
  const [facilityDescription, setFacilityDescription] = useState("");
  const [assessmentFacilityId, setAssessmentFacilityId] = useState("");
  const [features, setFeatures] = useState<AccessibilityFeatures>({ ...EMPTY_FEATURES });
  const [assessmentNotes, setAssessmentNotes] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      facilities: facilities.length,
      completed: assessments.filter((item) => item.status === "completed").length,
      pending: assessments.filter((item) => item.status === "pending").length,
      updates: assessments.filter((item) => item.status === "needs-update").length,
    }),
    [assessments, facilities.length],
  );

  const canManage = role === "organisation" || role === "admin";

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-navy">Institutional dashboard</h1>
        <p className="max-w-3xl text-lg text-fg-muted">
          Register an organisation, add facilities, and save accessibility assessments. Saved records
          appear on the map as organisation-submitted, not independently verified.
        </p>
      </header>
      <DemoBanner>
        This prototype has no server account system. The active organisation is stored in this browser.
        Institutions can edit only their own records. Administrators can switch between organisations.
      </DemoBanner>

      {!active ? (
        <Card>
          <CardBody>
            <h2 className="text-xl font-bold text-navy">Register an organisation</h2>
            <form
              className="mt-4 grid gap-3 md:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!profile.name.trim() || !profile.city.trim() || !profile.address.trim() || !profile.contactEmail.includes("@")) {
                  setError("Name, city, address, and a valid contact email are required.");
                  return;
                }
                const record = {
                  id: createId("org"),
                  name: profile.name.trim(),
                  type: profile.type,
                  countryCode: profile.countryCode,
                  region: profile.region.trim() || profile.city.trim(),
                  city: profile.city.trim(),
                  address: profile.address.trim(),
                  contactEmail: profile.contactEmail.trim(),
                  contactPhone: profile.contactPhone.trim(),
                  website: profile.website.trim(),
                  description: profile.description.trim(),
                  demo: false,
                };
                addOrganisation(record);
                setError(null);
                setNotice(`${record.name} was saved. You can now add facilities.`);
              }}
            >
              <label className="text-sm font-semibold">Organisation name<input required className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
              <label className="text-sm font-semibold">Type<select className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={profile.type} onChange={(event) => setProfile({ ...profile, type: event.target.value as OrganisationType })}>{ORG_TYPES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
              <label className="text-sm font-semibold">Country<select className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={profile.countryCode} onChange={(event) => setProfile({ ...profile, countryCode: event.target.value as AfricanCountryCode })}>{COUNTRIES.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}</select></label>
              <label className="text-sm font-semibold">Region<input className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={profile.region} onChange={(event) => setProfile({ ...profile, region: event.target.value })} /></label>
              <label className="text-sm font-semibold">City<input required className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={profile.city} onChange={(event) => setProfile({ ...profile, city: event.target.value })} /></label>
              <label className="text-sm font-semibold">Address<input required className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={profile.address} onChange={(event) => setProfile({ ...profile, address: event.target.value })} /></label>
              <label className="text-sm font-semibold">Contact email<input required type="email" className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={profile.contactEmail} onChange={(event) => setProfile({ ...profile, contactEmail: event.target.value })} /></label>
              <label className="text-sm font-semibold">Phone<input className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={profile.contactPhone} onChange={(event) => setProfile({ ...profile, contactPhone: event.target.value })} /></label>
              <label className="text-sm font-semibold md:col-span-2">Website<input className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={profile.website} onChange={(event) => setProfile({ ...profile, website: event.target.value })} /></label>
              <label className="text-sm font-semibold md:col-span-2">Description<textarea rows={3} className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={profile.description} onChange={(event) => setProfile({ ...profile, description: event.target.value })} /></label>
              <div className="md:col-span-2">
                <button className="min-h-12 rounded-lg bg-primary px-5 font-semibold text-primary-fg" type="submit">Save organisation</button>
              </div>
            </form>
          </CardBody>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Facilities" value={counts.facilities} />
            <StatCard label="Completed assessments" value={counts.completed} />
            <StatCard label="Pending assessments" value={counts.pending} />
            <StatCard label="Needs update" value={counts.updates} />
          </div>
          <Card>
            <CardBody className="space-y-2">
              <h2 className="text-xl font-bold text-navy">{active.name}</h2>
              <p className="text-sm text-fg-muted">{active.city}, {active.region}. Contact is stored locally and is not published in open data.</p>
              {role === "admin" ? (
                <label className="block text-sm font-semibold">
                  Organisation
                  <select className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={active.id} onChange={(event) => setActiveOrganisationId(event.target.value)}>
                    {snapshot.organisations.map((organisation) => (
                      <option key={organisation.id} value={organisation.id}>{organisation.name}</option>
                    ))}
                  </select>
                </label>
              ) : null}
              {canManage ? (
                <form
                  key={active.id}
                  className="mt-3 grid gap-3 md:grid-cols-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const form = new FormData(event.currentTarget);
                    const name = String(form.get("name") ?? "").trim();
                    const city = String(form.get("city") ?? "").trim();
                    const address = String(form.get("address") ?? "").trim();
                    const contactEmail = String(form.get("email") ?? "").trim();
                    if (!name || !city || !address || !contactEmail.includes("@")) {
                      setError("Profile needs a name, city, address, and valid email.");
                      setNotice(null);
                      return;
                    }
                    saveOrganisation({
                      ...active,
                      name,
                      city,
                      region: String(form.get("region") ?? "").trim() || city,
                      address,
                      contactEmail,
                      contactPhone: String(form.get("phone") ?? "").trim(),
                      website: String(form.get("website") ?? "").trim(),
                      description: String(form.get("description") ?? "").trim(),
                    });
                    setError(null);
                    setNotice("Organisation profile saved.");
                  }}
                >
                  <label className="text-sm font-semibold">Name<input name="name" defaultValue={active.name} className="mt-1 w-full rounded-lg border border-border px-3 py-3" /></label>
                  <label className="text-sm font-semibold">City<input name="city" defaultValue={active.city} className="mt-1 w-full rounded-lg border border-border px-3 py-3" /></label>
                  <label className="text-sm font-semibold">Region<input name="region" defaultValue={active.region} className="mt-1 w-full rounded-lg border border-border px-3 py-3" /></label>
                  <label className="text-sm font-semibold">Address<input name="address" defaultValue={active.address} className="mt-1 w-full rounded-lg border border-border px-3 py-3" /></label>
                  <label className="text-sm font-semibold">Email<input name="email" type="email" defaultValue={active.contactEmail} className="mt-1 w-full rounded-lg border border-border px-3 py-3" /></label>
                  <label className="text-sm font-semibold">Phone<input name="phone" defaultValue={active.contactPhone} className="mt-1 w-full rounded-lg border border-border px-3 py-3" /></label>
                  <label className="text-sm font-semibold md:col-span-2">Website<input name="website" defaultValue={active.website} className="mt-1 w-full rounded-lg border border-border px-3 py-3" /></label>
                  <label className="text-sm font-semibold md:col-span-2">Description<textarea name="description" defaultValue={active.description} rows={3} className="mt-1 w-full rounded-lg border border-border px-3 py-3" /></label>
                  <div className="md:col-span-2"><button className="min-h-12 rounded-lg bg-primary px-5 font-semibold text-primary-fg" type="submit">Save profile</button></div>
                </form>
              ) : null}
            </CardBody>
          </Card>

          {canManage ? (
            <Card>
              <CardBody>
                <h2 className="text-xl font-bold text-navy">Add a facility</h2>
                <form
                  className="mt-4 grid gap-3 md:grid-cols-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const lat = Number(facilityLat);
                    const lng = Number(facilityLng);
                    if (!facilityName.trim() || !facilityCity.trim() || Number.isNaN(lat) || Number.isNaN(lng)) {
                      setError("Facility name, city, latitude, and longitude are required.");
                      return;
                    }
                    const record = {
                      id: createId("fac"),
                      organisationId: active.id,
                      name: facilityName.trim(),
                      category: facilityCategory,
                      countryCode: active.countryCode,
                      region: active.region,
                      city: facilityCity.trim(),
                      address: facilityAddress.trim() || facilityCity.trim(),
                      lat,
                      lng,
                      description: facilityDescription.trim(),
                      features: { ...EMPTY_FEATURES },
                      provenance: "organisation-submitted" as const,
                      lastUpdated: new Date().toISOString().slice(0, 10),
                      demo: false,
                      notes: "Organisation-submitted. Not independently verified.",
                    };
                    addFacility(record);
                    saveAssessment({
                      id: createId("as"),
                      facilityId: record.id,
                      organisationId: active.id,
                      status: "pending",
                      completedAt: null,
                      notes: "Assessment not yet completed.",
                      features: { ...EMPTY_FEATURES },
                      demo: false,
                    });
                    setFacilityName("");
                    setError(null);
                    setNotice(`${record.name} is saved and visible on the map.`);
                  }}
                >
                  <label className="text-sm font-semibold">Facility name<input required className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={facilityName} onChange={(event) => setFacilityName(event.target.value)} /></label>
                  <label className="text-sm font-semibold">Category<select className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={facilityCategory} onChange={(event) => setFacilityCategory(event.target.value as FacilityCategory)}>{(Object.keys(CATEGORY_LABELS) as FacilityCategory[]).map((key) => <option key={key} value={key}>{CATEGORY_LABELS[key]}</option>)}</select></label>
                  <label className="text-sm font-semibold">City<input required className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={facilityCity} onChange={(event) => setFacilityCity(event.target.value)} /></label>
                  <label className="text-sm font-semibold">Address<input className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={facilityAddress} onChange={(event) => setFacilityAddress(event.target.value)} /></label>
                  <label className="text-sm font-semibold">Latitude<input required className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={facilityLat} onChange={(event) => setFacilityLat(event.target.value)} /></label>
                  <label className="text-sm font-semibold">Longitude<input required className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={facilityLng} onChange={(event) => setFacilityLng(event.target.value)} /></label>
                  <label className="text-sm font-semibold md:col-span-2">Description<textarea rows={2} className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={facilityDescription} onChange={(event) => setFacilityDescription(event.target.value)} /></label>
                  <div className="md:col-span-2"><button className="min-h-12 rounded-lg bg-primary px-5 font-semibold text-primary-fg" type="submit">Save facility</button></div>
                </form>
              </CardBody>
            </Card>
          ) : (
            <p className="text-sm text-fg-muted">Switch the demonstration role to Institution to edit records.</p>
          )}

          <Card>
            <CardBody className="space-y-3">
              <h2 className="text-xl font-bold text-navy">Accessibility assessment</h2>
              {facilities.length === 0 ? <p>Add a facility before completing an assessment.</p> : (
                <form
                  className="space-y-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const facilityId = assessmentFacilityId || facilities[0].id;
                    saveAssessment({
                      id: createId("as"),
                      facilityId,
                      organisationId: active.id,
                      status: "completed",
                      completedAt: new Date().toISOString().slice(0, 10),
                      notes: assessmentNotes.trim() || "Organisation self-assessment.",
                      features,
                      demo: false,
                    });
                    setNotice("Assessment saved. The facility record on the map now uses these statuses.");
                  }}
                >
                  <label className="block text-sm font-semibold">
                    Facility
                    <select className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={assessmentFacilityId || facilities[0].id} onChange={(event) => setAssessmentFacilityId(event.target.value)}>
                      {facilities.map((facility) => <option key={facility.id} value={facility.id}>{facility.name}</option>)}
                    </select>
                  </label>
                  <div className="grid gap-3 md:grid-cols-2">
                    {FEATURE_KEYS.map((key) => (
                      <label key={key} className="text-sm font-semibold">
                        {FEATURE_LABELS[key]}
                        <select className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={features[key]} onChange={(event) => setFeatures({ ...features, [key]: event.target.value as FeatureStatus })}>
                          {(Object.keys(STATUS_LABELS) as FeatureStatus[]).map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
                        </select>
                      </label>
                    ))}
                  </div>
                  <label className="block text-sm font-semibold">Notes<textarea rows={3} className="mt-1 w-full rounded-lg border border-border px-3 py-3" value={assessmentNotes} onChange={(event) => setAssessmentNotes(event.target.value)} /></label>
                  <button className="min-h-12 rounded-lg bg-primary px-5 font-semibold text-primary-fg" type="submit">Save assessment</button>
                </form>
              )}
            </CardBody>
          </Card>

          <ul className="space-y-3">
            {facilities.map((facility) => (
              <li key={facility.id} className="rounded-lg border border-border bg-surface p-4">
                <p className="font-semibold">{facility.name}</p>
                <p className="text-sm text-fg-muted">{facility.city} · {facility.lat.toFixed(4)}, {facility.lng.toFixed(4)} · {facility.provenance}</p>
                <div className="mt-2"><FeatureStatusBadge status={facility.features.wheelchairAccess} /></div>
              </li>
            ))}
          </ul>
        </>
      )}
      {error ? <p className="text-sm text-danger" role="alert">{error}</p> : null}
      {notice ? <p className="text-sm text-success" role="status">{notice}</p> : null}
    </div>
  );
}
