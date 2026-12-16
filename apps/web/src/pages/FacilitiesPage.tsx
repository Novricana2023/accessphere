import { Card, CardBody } from "@/components/ui/card";
import { DemoBanner } from "@/components/platform/DemoBanner";
import { FeatureStatusBadge } from "@/components/platform/FeatureStatusBadge";
import { appDocumentTitle } from "@/app/brand";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { COUNTRIES } from "@/platform/countries";
import { usePlatform } from "@/platform/PlatformContext";
import { CATEGORY_LABELS, PROVENANCE_LABELS, type FacilityCategory } from "@/platform/types";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

export function FacilitiesPage() {
  const { snapshot } = usePlatform();
  useDocumentTitle(appDocumentTitle("Public facilities"));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FacilityCategory | "all">("all");

  const list = useMemo(() => {
    return snapshot.facilities.filter((facility) => {
      if (category !== "all" && facility.category !== category) {
        return false;
      }
      if (!query.trim()) {
        return true;
      }
      const haystack = `${facility.name} ${facility.city} ${facility.countryCode}`.toLowerCase();
      return haystack.includes(query.trim().toLowerCase());
    });
  }, [category, query, snapshot.facilities]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-navy">Explore public facilities</h1>
        <p className="max-w-3xl text-lg text-fg-muted">
          Browse demonstration hospitals, schools, government offices, transport, sanitation, parks,
          and community buildings.
        </p>
      </header>
      <DemoBanner>
        Facility records mix organisation-submitted, community-reported, pending, and verified
        demonstration data.
      </DemoBanner>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          className="rounded-lg border border-border px-3 py-3"
          placeholder="Search facilities"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          className="rounded-lg border border-border px-3 py-3"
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
      </div>
      {list.length === 0 ? (
        <p className="text-fg-muted">No facilities match this search.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((facility) => {
            const country = COUNTRIES.find((item) => item.code === facility.countryCode)?.name;
            return (
              <Card key={facility.id}>
                <CardBody className="space-y-2">
                  <p className="text-xs font-semibold uppercase text-primary">
                    {CATEGORY_LABELS[facility.category]}
                  </p>
                  <h2 className="text-xl font-bold text-navy">
                    <Link to={`/facilities/${facility.id}`}>{facility.name}</Link>
                  </h2>
                  <p className="text-sm text-fg-muted">
                    {facility.city}, {country}
                  </p>
                  <p className="text-sm text-fg-muted">
                    {PROVENANCE_LABELS[facility.provenance]}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <FeatureStatusBadge status={facility.features.wheelchairAccess} />
                    <FeatureStatusBadge status={facility.features.accessibleToilet} />
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
