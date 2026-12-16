import { APP_NAME, APP_TAGLINE, appDocumentTitle } from "@/app/brand";
import { Card, CardBody } from "@/components/ui/card";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { Link } from "react-router-dom";

export function AboutPage() {
  useDocumentTitle(appDocumentTitle("About"));
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">{APP_TAGLINE}</p>
        <h1 className="text-3xl font-bold text-navy">About {APP_NAME}</h1>
        <p className="max-w-3xl text-lg text-fg-muted">
          {APP_NAME} is an AI-powered accessibility intelligence prototype for African public services.
          It connects assistive communication, a public accessibility map, community reports, institutional
          records, and government-facing indicators.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        <Card><CardBody className="space-y-2"><h2 className="text-xl font-bold text-navy">What it does</h2><p>People can use on-device navigation, reading, sign language, and speech tools, explore facilities, and submit accessibility reports.</p></CardBody></Card>
        <Card><CardBody className="space-y-2"><h2 className="text-xl font-bold text-navy">What it does not claim</h2><p>Sample records are labelled demonstration data. The platform does not certify buildings and does not determine legal compliance or rights violations.</p></CardBody></Card>
        <Card><CardBody className="space-y-2"><h2 className="text-xl font-bold text-navy">Where data lives</h2><p>There is no project database server. Map, institution, and report records are stored in this browser and merged with a labelled seed dataset. AI camera features run on device.</p></CardBody></Card>
        <Card><CardBody className="space-y-2"><h2 className="text-xl font-bold text-navy">Start here</h2><ul className="space-y-1 text-sm"><li><Link className="font-semibold text-primary" to="/map">Accessibility map</Link></li><li><Link className="font-semibold text-primary" to="/assist">Assistive communication</Link></li><li><Link className="font-semibold text-primary" to="/community">Community contributions</Link></li><li><Link className="font-semibold text-primary" to="/data">Open data</Link></li></ul></CardBody></Card>
      </div>
    </div>
  );
}
