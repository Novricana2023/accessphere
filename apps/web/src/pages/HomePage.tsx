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
    <div className="space-y-12">
      <section className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)] lg:gap-12">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-[0.16em] text-accent uppercase">{APP_TAGLINE}</p>
          <h1 className="mt-4 max-w-xl">
            {APP_NAME} connects people, public infrastructure, institutions, and governments around
            disability inclusion.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-fg-muted">
            Use on-device assistive communication, explore mapped public facilities, document
            accessibility with institutions, and review demonstration intelligence for African
            countries. Malawi is the initial demonstration environment. Coverage elsewhere is sample
            data, not a national census.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link to="/map">Open accessibility map</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/assist">Use assistive communication</Link>
            </Button>
          </div>
        </div>
        <figure className="relative lg:mb-2 lg:translate-y-3">
          <img
            src="/features/accessphere-cover-v2.jpg"
            alt="People at a step-free public entrance: one using a white cane on tactile paving, one using a wheelchair, two people using sign language, and one person reading text on a phone."
            width={1600}
            height={900}
            className="block aspect-[4/5] w-full rounded-lg object-cover shadow-md sm:aspect-[5/4] lg:aspect-[4/5]"
          />
          <figcaption className="mt-3 text-sm leading-relaxed text-fg-muted">
            Step-free arrival, sign language, and reading on a phone — the tools and the map sit in
            the same product.
          </figcaption>
        </figure>
      </section>

      <ul className="grid gap-px overflow-hidden rounded-lg border border-border bg-border shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <li className="bg-surface">
          <Link className="block h-full px-4 py-4 text-navy no-underline transition-colors [@media(hover:hover)]:hover:bg-sage" to="/navigate">
            <span className="font-display text-xs tracking-[0.14em] text-accent">01</span>
            <span className="mt-2 block font-display text-lg font-medium">Navigation and vision</span>
            <span className="mt-1 block text-sm text-fg-muted">Spoken guidance from the camera</span>
          </Link>
        </li>
        <li className="bg-surface">
          <Link className="block h-full px-4 py-4 text-navy no-underline transition-colors [@media(hover:hover)]:hover:bg-sage" to="/read">
            <span className="font-display text-xs tracking-[0.14em] text-accent">02</span>
            <span className="mt-2 block font-display text-lg font-medium">Read text aloud</span>
            <span className="mt-1 block text-sm text-fg-muted">Menus, signs, and documents</span>
          </Link>
        </li>
        <li className="bg-surface">
          <Link className="block h-full px-4 py-4 text-navy no-underline transition-colors [@media(hover:hover)]:hover:bg-sage" to="/sign">
            <span className="font-display text-xs tracking-[0.14em] text-accent">03</span>
            <span className="mt-2 block font-display text-lg font-medium">Sign language</span>
            <span className="mt-1 block text-sm text-fg-muted">Supported signs spoken aloud</span>
          </Link>
        </li>
        <li className="bg-surface">
          <Link className="block h-full px-4 py-4 text-navy no-underline transition-colors [@media(hover:hover)]:hover:bg-sage" to="/settings">
            <span className="font-display text-xs tracking-[0.14em] text-accent">04</span>
            <span className="mt-2 block font-display text-lg font-medium">Accessibility settings</span>
            <span className="mt-1 block text-sm text-fg-muted">Larger text, contrast, and speech</span>
          </Link>
        </li>
      </ul>

      <DemoBanner>
        Figures below are from the Accessphere demonstration dataset. Missing information is not
        evidence of non-compliance.
      </DemoBanner>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-sage-deep uppercase">Field view</p>
            <h2 className="mt-1">Malawi buildings on Google Maps</h2>
          </div>
          <Link className="text-sm font-semibold text-accent underline decoration-accent/40 underline-offset-4" to="/map">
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
        <Card className="bg-navy text-primary-fg [@media(hover:hover)]:hover:shadow-md">
          <CardBody className="space-y-4">
            <h2 className="text-primary-fg">Assistive tools</h2>
            <p className="text-sage">
              On-device navigation and vision, reading, and sign-language communication. These
              tools still run locally in the browser.
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link className="font-semibold text-primary-fg underline decoration-accent underline-offset-4" to="/navigate">
                  Navigation and vision
                </Link>
              </li>
              <li>
                <Link className="font-semibold text-primary-fg underline decoration-accent underline-offset-4" to="/read">
                  Read printed text
                </Link>
              </li>
              <li>
                <Link className="font-semibold text-primary-fg underline decoration-accent underline-offset-4" to="/sign">
                  Sign language
                </Link>
              </li>
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-4">
            <h2>Map preview</h2>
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
