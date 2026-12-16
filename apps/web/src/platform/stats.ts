import { COUNTRIES } from "./countries";
import type { PlatformSnapshot } from "./store";
import type {
  AccessibilityFeatureKey,
  AfricanCountryCode,
  FacilityCategory,
  FacilityRecord,
} from "./types";
import { FEATURE_LABELS } from "./types";

const FEATURE_KEYS = Object.keys(FEATURE_LABELS) as AccessibilityFeatureKey[];

export function documentedFeatureCount(facility: FacilityRecord): number {
  return FEATURE_KEYS.filter((key) => {
    const status = facility.features[key];
    return status === "available" || status === "unavailable" || status === "not-applicable";
  }).length;
}

export function wheelchairDocumented(facility: FacilityRecord): boolean {
  const status = facility.features.wheelchairAccess;
  return status === "available" || status === "unavailable" || status === "not-applicable";
}

export function computePlatformStats(snapshot: PlatformSnapshot) {
  const facilities = snapshot.facilities;
  const documented = facilities.filter((item) => documentedFeatureCount(item) > 0);
  const awaiting = facilities.filter(
    (item) =>
      item.provenance === "pending-verification" ||
      snapshot.assessments.some(
        (assessment) => assessment.facilityId === item.id && assessment.status === "pending",
      ),
  );
  const byCountry = COUNTRIES.map((country) => {
    const countryFacilities = facilities.filter((item) => item.countryCode === country.code);
    return {
      code: country.code,
      name: country.name,
      facilities: countryFacilities.length,
      documented: countryFacilities.filter((item) => documentedFeatureCount(item) > 0).length,
      reports: snapshot.reports.filter((item) => item.countryCode === country.code).length,
    };
  });

  const byCategory = (Object.keys(groupByCategory(facilities)) as FacilityCategory[]).map(
    (category) => ({
      category,
      count: groupByCategory(facilities)[category],
    }),
  );

  const featureCoverage = FEATURE_KEYS.map((key) => {
    const available = facilities.filter((item) => item.features[key] === "available").length;
    const unavailable = facilities.filter((item) => item.features[key] === "unavailable").length;
    const documentedCount = available + unavailable;
    return {
      key,
      label: FEATURE_LABELS[key],
      available,
      unavailable,
      documented: documentedCount,
      coverage: facilities.length === 0 ? 0 : documentedCount / facilities.length,
    };
  });

  return {
    totalFacilities: facilities.length,
    totalOrganisations: snapshot.organisations.length,
    documentedFacilities: documented.length,
    awaitingVerification: new Set(awaiting.map((item) => item.id)).size,
    communityReports: snapshot.reports.length,
    pendingReports: snapshot.reports.filter((item) => item.status === "pending-verification").length,
    verifiedReports: snapshot.reports.filter((item) => item.status === "verified").length,
    completedAssessments: snapshot.assessments.filter((item) => item.status === "completed").length,
    pendingAssessments: snapshot.assessments.filter((item) => item.status === "pending").length,
    needsUpdateAssessments: snapshot.assessments.filter((item) => item.status === "needs-update")
      .length,
    byCountry,
    byCategory,
    featureCoverage,
    commitments: snapshot.commitments,
  };
}

function groupByCategory(facilities: FacilityRecord[]): Record<FacilityCategory, number> {
  const counts: Record<FacilityCategory, number> = {
    healthcare: 0,
    education: 0,
    government: 0,
    pathway: 0,
    transport: 0,
    sanitation: 0,
    recreation: 0,
    community: 0,
  };
  for (const facility of facilities) {
    counts[facility.category] += 1;
  }
  return counts;
}

export function facilitiesForCountry(
  snapshot: PlatformSnapshot,
  code: AfricanCountryCode | "all",
): FacilityRecord[] {
  if (code === "all") {
    return snapshot.facilities;
  }
  return snapshot.facilities.filter((item) => item.countryCode === code);
}
