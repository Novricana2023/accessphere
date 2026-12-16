import { FacilityDetails } from "@/components/platform/FacilityDetails";
import { PageBackLink } from "@/components/layout/PageBackLink";
import { Card, CardBody } from "@/components/ui/card";
import { appDocumentTitle } from "@/app/brand";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { usePlatform } from "@/platform/PlatformContext";
import { useParams } from "react-router-dom";

export function FacilityDetailPage() {
  const { facilityId } = useParams();
  const { snapshot } = usePlatform();
  const facility = snapshot.facilities.find((item) => item.id === facilityId);
  useDocumentTitle(appDocumentTitle(facility?.name ?? "Facility"));

  if (!facility) {
    return (
      <div className="space-y-4">
        <PageBackLink to="/facilities" />
        <p>This facility was not found in the demonstration dataset.</p>
      </div>
    );
  }

  const organisation = snapshot.organisations.find((item) => item.id === facility.organisationId);
  const assessment = snapshot.assessments.find((item) => item.facilityId === facility.id);
  const reports = snapshot.reports.filter((item) => item.facilityId === facility.id);

  return (
    <div className="space-y-6">
      <PageBackLink to="/facilities" />
      <Card>
        <CardBody>
          <FacilityDetails facility={facility} />
        </CardBody>
      </Card>
      {organisation ? (
        <Card>
          <CardBody>
            <h2 className="text-lg font-bold text-navy">Managing organisation</h2>
            <p className="mt-2">{organisation.name}</p>
            <p className="text-sm text-fg-muted">{organisation.description}</p>
          </CardBody>
        </Card>
      ) : null}
      {assessment ? (
        <Card>
          <CardBody>
            <h2 className="text-lg font-bold text-navy">Assessment</h2>
            <p className="mt-2 text-sm text-fg-muted">
              Status: {assessment.status}. {assessment.notes}
            </p>
          </CardBody>
        </Card>
      ) : null}
      {reports.length > 0 ? (
        <Card>
          <CardBody className="space-y-2">
            <h2 className="text-lg font-bold text-navy">Community reports</h2>
            {reports.map((report) => (
              <p key={report.id} className="text-sm">
                {report.summary} ({report.status})
              </p>
            ))}
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}
