import { APP_NAME, APP_TAGLINE, appDocumentTitle } from "@/app/brand";
import { AccessibilityMap } from "@/components/platform/AccessibilityMap";
import { DemoBanner } from "@/components/platform/DemoBanner";
import { StatCard } from "@/components/platform/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { usePlatform } from "@/platform/PlatformContext";
import { computePlatformStats } from "@/platform/stats";
import { CATEGORY_LABELS } from "@/platform/types";
import { useState } from "react";
import { Link } from "react-router-dom";

export function HomePage() {
  const [selectedId, setSelectedId] = useState("fac-kch-main");
  const { snapshot } = usePlatform();
  const stats = computePlatformStats(snapshot);
  useDocumentTitle(appDocumentTitle("Overview"));

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <img
          src="/features/accessphere-cover-v2.jpg"
          alt="People at a step-free public entrance: one using a white cane on tactile paving, one using a wheelchair, two people using sign language, and one person reading text on a phone."
          width={1600}
          height={900}
          className="block h-56 w-full object-cover object-center sm:h-72 lg:h-80"
        />
        <div className="px-5 py-8 sm:px-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">{APP_TAGLINE}</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            {APP_NAME} connects people, public infrastructure, institutions, and governments around
            disability inclusion.
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-fg-muted">
            Use on-device assistive communication, explore mapped public facilities, document
            accessibility with institutions, and review demonstration intelligence for African
            countries. Malawi is the initial demonstration environment. Coverage elsewhere is sample
            data, not a national census.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link to="/map">Open accessibility map</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/assist">Use assistive communication</Link>
            </Button>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <li>
              <Link className="block rounded-lg border border-border px-4 py-3 text-sm font-semibold text-navy no-underline" to="/navigate">
                Navigation and vision
                <span className="mt-1 block font-medium text-fg-muted">Spoken guidance from the camera</span>
              </Link>
            </li>
            <li>
              <Link className="block rounded-lg border border-border px-4 py-3 text-sm font-semibold text-navy no-underline" to="/read">
                Read text aloud
                <span className="mt-1 block font-medium text-fg-muted">Menus, signs, and documents</span>
              </Link>
            </li>
            <li>
              <Link className="block rounded-lg border border-border px-4 py-3 text-sm font-semibold text-navy no-underline" to="/sign">
                Sign language
                <span className="mt-1 block font-medium text-fg-muted">Supported signs spoken aloud</span>
              </Link>
            </li>
            <li>
              <Link className="block rounded-lg border border-border px-4 py-3 text-sm font-semibold text-navy no-underline" to="/settings">
                Accessibility settings
                <span className="mt-1 block font-medium text-fg-muted">Larger text, contrast, and speech</span>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <DemoBanner>
        Figures below are from the Accessphere demonstration dataset. Missing information is not
        evidence of non-compliance.
      </DemoBanner>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-navy">Malawi buildings on Google Maps</h2>
          <Link className="text-sm font-semibold text-primary" to="/map">
            Open full map
          </Link>
        </div>
        <AccessibilityMap
          facilities={snapshot.facilities.filter((facility) => facility.countryCode === "MW")}
          selectedId={selectedId}
          countryCode="MW"
          onSelect={setSelectedId}
        />
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Mapped facilities"
          value={stats.totalFacilities}
          hint="Demonstration locations, not continent-wide coverage."
        />
        <StatCard
          label="Registered institutions"
          value={stats.totalOrganisations}
          hint="Hospitals, campuses, local authorities, and NGOs in the sample."
        />
        <StatCard
          label="Documented accessibility"
          value={stats.documentedFacilities}
          hint="Facilities with at least one confirmed available or unavailable feature."
        />
        <StatCard
          label="Awaiting verification"
          value={stats.awaitingVerification}
          hint="Organisation or community records that are not independently verified."
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardBody className="space-y-4">
            <h2 className="text-xl font-bold text-navy">Assistive tools</h2>
            <p className="text-fg-muted">
              On-device navigation and vision, reading, and sign-language communication. These
              tools still run locally in the browser.
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link className="font-semibold text-primary" to="/navigate">
                  Navigation and vision
                </Link>
              </li>
              <li>
                <Link className="font-semibold text-primary" to="/read">
                  Read printed text
                </Link>
              </li>
              <li>
                <Link className="font-semibold text-primary" to="/sign">
                  Sign language
                </Link>
              </li>
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-4">
            <h2 className="text-xl font-bold text-navy">Map preview</h2>
            <p className="text-fg-muted">
              Sample facilities are concentrated in Malawi, with additional demonstration points in
              Kenya, South Africa, Ghana, and Rwanda.
            </p>
            <ul className="space-y-2 text-sm text-fg">
              {stats.byCategory
                .filter((item) => item.count > 0)
                .map((item) => (
                  <li key={item.category} className="flex justify-between gap-3">
                    <span>{CATEGORY_LABELS[item.category]}</span>
                    <span className="tabular-nums text-fg-muted">{item.count}</span>
                  </li>
                ))}
            </ul>
            <div className="flex flex-col gap-2">
              <Button asChild variant="secondary" size="compact">
                <Link to="/facilities">Explore facilities</Link>
              </Button>
              <Button asChild variant="secondary" size="compact">
                <Link to="/community">Report an accessibility barrier</Link>
              </Button>
              <Button asChild variant="secondary" size="compact">
                <Link to="/institutions">Register an institution</Link>
              </Button>
              <Button asChild variant="secondary" size="compact">
                <Link to="/intelligence">Open accessibility intelligence</Link>
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
