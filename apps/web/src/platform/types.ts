export type AfricanCountryCode =
  | "MW"
  | "KE"
  | "ZA"
  | "GH"
  | "RW"
  | "NG"
  | "TZ"
  | "UG"
  | "ET"
  | "SN";

export type FacilityCategory =
  | "healthcare"
  | "education"
  | "government"
  | "transport"
  | "sanitation"
  | "recreation"
  | "community"
  | "pathway";

export type FeatureStatus =
  | "available"
  | "unavailable"
  | "not-documented"
  | "pending-verification"
  | "not-applicable"
  | "not-assessed";

export type DataProvenance =
  | "organisation-submitted"
  | "community-reported"
  | "pending-verification"
  | "verified";

export type OrganisationType =
  | "hospital"
  | "school"
  | "university"
  | "government"
  | "local-authority"
  | "ngo"
  | "disability-organisation"
  | "other";

export type PlatformRole = "public" | "organisation" | "admin" | "government";

export type AccessibilityFeatureKey =
  | "wheelchairAccess"
  | "ramps"
  | "stepFreeEntrance"
  | "accessibleEntrance"
  | "accessibleToilet"
  | "elevator"
  | "accessibleParking"
  | "wayfindingSignage"
  | "brailleTactile"
  | "signLanguageSupport"
  | "hearingAccess"
  | "visualAssistance"
  | "accessiblePathways"
  | "inclusiveCommunication";

export interface CountryRecord {
  code: AfricanCountryCode;
  name: string;
  capital: string;
  center: [number, number];
  zoom: number;
}

export interface OrganisationRecord {
  id: string;
  name: string;
  type: OrganisationType;
  countryCode: AfricanCountryCode;
  region: string;
  city: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
  website: string;
  description: string;
  demo: boolean;
}

export interface AccessibilityFeatures {
  wheelchairAccess: FeatureStatus;
  ramps: FeatureStatus;
  stepFreeEntrance: FeatureStatus;
  accessibleEntrance: FeatureStatus;
  accessibleToilet: FeatureStatus;
  elevator: FeatureStatus;
  accessibleParking: FeatureStatus;
  wayfindingSignage: FeatureStatus;
  brailleTactile: FeatureStatus;
  signLanguageSupport: FeatureStatus;
  hearingAccess: FeatureStatus;
  visualAssistance: FeatureStatus;
  accessiblePathways: FeatureStatus;
  inclusiveCommunication: FeatureStatus;
}

export interface FacilityRecord {
  id: string;
  organisationId: string;
  name: string;
  category: FacilityCategory;
  countryCode: AfricanCountryCode;
  region: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  description: string;
  features: AccessibilityFeatures;
  provenance: DataProvenance;
  lastUpdated: string;
  demo: boolean;
  notes: string;
}

export interface AssessmentRecord {
  id: string;
  facilityId: string;
  organisationId: string;
  status: "completed" | "pending" | "needs-update";
  completedAt: string | null;
  notes: string;
  features: AccessibilityFeatures;
  demo: boolean;
}

export type ContributionKind =
  | "barrier"
  | "missing-facility"
  | "pathway"
  | "record-update"
  | "new-facility";

export interface CommunityReport {
  id: string;
  facilityId: string | null;
  countryCode: AfricanCountryCode;
  city: string;
  category: FacilityCategory;
  summary: string;
  detail: string;
  reporterRole: "community" | "organisation";
  status: "pending-verification" | "verified" | "rejected" | "correction-requested";
  createdAt: string;
  demo: boolean;
  kind?: ContributionKind;
  proposedName?: string;
  address?: string;
  region?: string;
  lat?: number | null;
  lng?: number | null;
  evidenceNote?: string;
}

export interface InclusionCommitment {
  id: string;
  organisationId: string;
  countryCode: AfricanCountryCode;
  title: string;
  target: string;
  progressNote: string;
  status: "planned" | "in-progress" | "completed";
  dueYear: number;
  demo: boolean;
}

export const FEATURE_LABELS: Record<AccessibilityFeatureKey, string> = {
  wheelchairAccess: "Wheelchair accessibility",
  ramps: "Ramps and step-free approaches",
  stepFreeEntrance: "Step-free entrance",
  accessibleEntrance: "Accessible entrance and exit",
  accessibleToilet: "Accessible toilet",
  elevator: "Elevator or lift",
  accessibleParking: "Accessible parking",
  wayfindingSignage: "Signage and wayfinding",
  brailleTactile: "Braille and tactile indicators",
  signLanguageSupport: "Sign-language support",
  hearingAccess: "Hearing accessibility",
  visualAssistance: "Visual assistance",
  accessiblePathways: "Accessible pedestrian pathways",
  inclusiveCommunication: "Accessible communication services",
};

export const CATEGORY_LABELS: Record<FacilityCategory, string> = {
  healthcare: "Hospitals and healthcare",
  education: "Schools and universities",
  government: "Government and public offices",
  pathway: "Roads and pedestrian routes",
  transport: "Public transport",
  sanitation: "Public toilets and sanitation",
  recreation: "Parks and recreation",
  community: "Community and other public buildings",
};

export const STATUS_LABELS: Record<FeatureStatus, string> = {
  available: "Available",
  unavailable: "Unavailable",
  "not-documented": "Not documented",
  "pending-verification": "Pending verification",
  "not-applicable": "Not applicable",
  "not-assessed": "Not yet assessed",
};

export const PROVENANCE_LABELS: Record<DataProvenance, string> = {
  "organisation-submitted": "Organisation submitted",
  "community-reported": "Community reported",
  "pending-verification": "Pending verification",
  verified: "Verified",
};

export const EMPTY_FEATURES: AccessibilityFeatures = {
  wheelchairAccess: "not-assessed",
  ramps: "not-assessed",
  stepFreeEntrance: "not-assessed",
  accessibleEntrance: "not-assessed",
  accessibleToilet: "not-assessed",
  elevator: "not-assessed",
  accessibleParking: "not-assessed",
  wayfindingSignage: "not-assessed",
  brailleTactile: "not-assessed",
  signLanguageSupport: "not-assessed",
  hearingAccess: "not-assessed",
  visualAssistance: "not-assessed",
  accessiblePathways: "not-assessed",
  inclusiveCommunication: "not-assessed",
};
