import {
  SEED_ASSESSMENTS,
  SEED_COMMITMENTS,
  SEED_FACILITIES,
  SEED_ORGANISATIONS,
  SEED_REPORTS,
} from "./seed";
import type {
  AssessmentRecord,
  CommunityReport,
  FacilityRecord,
  InclusionCommitment,
  OrganisationRecord,
  PlatformRole,
} from "./types";
import { EMPTY_FEATURES } from "./types";

const STORAGE_KEY = "accessphere-platform-v1";
const ROLE_KEY = "accessphere-role";
const ORG_KEY = "accessphere-active-org";

export interface PlatformSnapshot {
  organisations: OrganisationRecord[];
  facilities: FacilityRecord[];
  assessments: AssessmentRecord[];
  reports: CommunityReport[];
  commitments: InclusionCommitment[];
}

interface UserOverlay {
  organisations: OrganisationRecord[];
  facilities: FacilityRecord[];
  assessments: AssessmentRecord[];
  reports: CommunityReport[];
  commitments: InclusionCommitment[];
}

const EMPTY_OVERLAY: UserOverlay = {
  organisations: [],
  facilities: [],
  assessments: [],
  reports: [],
  commitments: [],
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readOverlay(): UserOverlay {
  if (!canUseStorage()) {
    return EMPTY_OVERLAY;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return EMPTY_OVERLAY;
    }
    const parsed = JSON.parse(raw) as Partial<UserOverlay>;
    return {
      organisations: parsed.organisations ?? [],
      facilities: parsed.facilities ?? [],
      assessments: parsed.assessments ?? [],
      reports: parsed.reports ?? [],
      commitments: parsed.commitments ?? [],
    };
  } catch {
    return EMPTY_OVERLAY;
  }
}

function writeOverlay(overlay: UserOverlay): void {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overlay));
}

function mergeById<T extends { id: string }>(seed: T[], extra: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of seed) {
    map.set(item.id, item);
  }
  for (const item of extra) {
    map.set(item.id, item);
  }
  return [...map.values()];
}

export function loadSnapshot(): PlatformSnapshot {
  const overlay = readOverlay();
  return {
    organisations: mergeById(SEED_ORGANISATIONS, overlay.organisations),
    facilities: mergeById(SEED_FACILITIES, overlay.facilities),
    assessments: mergeById(SEED_ASSESSMENTS, overlay.assessments),
    reports: mergeById(SEED_REPORTS, overlay.reports),
    commitments: mergeById(SEED_COMMITMENTS, overlay.commitments),
  };
}

export function persistOrganisation(record: OrganisationRecord): PlatformSnapshot {
  const overlay = readOverlay();
  overlay.organisations = mergeById(overlay.organisations, [record]);
  writeOverlay(overlay);
  return loadSnapshot();
}

export function persistFacility(record: FacilityRecord): PlatformSnapshot {
  const overlay = readOverlay();
  overlay.facilities = mergeById(overlay.facilities, [record]);
  writeOverlay(overlay);
  return loadSnapshot();
}

export function persistAssessment(record: AssessmentRecord): PlatformSnapshot {
  const overlay = readOverlay();
  overlay.assessments = mergeById(overlay.assessments, [record]);
  overlay.facilities = overlay.facilities.map((facility) =>
    facility.id === record.facilityId
      ? {
          ...facility,
          features: record.features,
          lastUpdated: record.completedAt ?? facility.lastUpdated,
          provenance: "organisation-submitted",
        }
      : facility,
  );
  const seedMatch = SEED_FACILITIES.find((item) => item.id === record.facilityId);
  if (seedMatch && !overlay.facilities.some((item) => item.id === seedMatch.id)) {
    overlay.facilities.push({
      ...seedMatch,
      features: record.features,
      lastUpdated: record.completedAt ?? seedMatch.lastUpdated,
      provenance: "organisation-submitted",
      notes: "Updated from organisation assessment. Not independently verified.",
    });
  }
  writeOverlay(overlay);
  return loadSnapshot();
}

export function persistReport(record: CommunityReport): PlatformSnapshot {
  const overlay = readOverlay();
  overlay.reports = mergeById(overlay.reports, [record]);
  writeOverlay(overlay);
  return loadSnapshot();
}

export function persistCommitment(record: InclusionCommitment): PlatformSnapshot {
  const overlay = readOverlay();
  overlay.commitments = mergeById(overlay.commitments, [record]);
  writeOverlay(overlay);
  return loadSnapshot();
}

function upsertFacility(overlay: UserOverlay, record: FacilityRecord): void {
  const existing = overlay.facilities.findIndex((item) => item.id === record.id);
  if (existing >= 0) {
    overlay.facilities[existing] = record;
    return;
  }
  overlay.facilities.push(record);
}

export function reviewReport(
  reportId: string,
  status: CommunityReport["status"],
): PlatformSnapshot {
  const overlay = readOverlay();
  const snapshot = loadSnapshot();
  const current = snapshot.reports.find((item) => item.id === reportId);
  if (!current) {
    return snapshot;
  }
  overlay.reports = mergeById(overlay.reports, [{ ...current, status }]);

  if (status === "verified") {
    if (current.facilityId) {
      const facility = snapshot.facilities.find((item) => item.id === current.facilityId);
      if (facility) {
        upsertFacility(overlay, {
          ...facility,
          provenance: "verified",
          notes: `${facility.notes} Community report verified in demonstration review.`.trim(),
          lastUpdated: new Date().toISOString().slice(0, 10),
        });
      }
    } else if (
      current.proposedName &&
      typeof current.lat === "number" &&
      typeof current.lng === "number"
    ) {
      const facilityId = createId("fac");
      upsertFacility(overlay, {
        id: facilityId,
        organisationId: "community",
        name: current.proposedName,
        category: current.category,
        countryCode: current.countryCode,
        region: current.region ?? current.city,
        city: current.city,
        address: current.address ?? current.city,
        lat: current.lat,
        lng: current.lng,
        description: current.detail,
        features: { ...EMPTY_FEATURES },
        provenance: "community-reported",
        lastUpdated: new Date().toISOString().slice(0, 10),
        demo: false,
        notes: "Added from an approved community suggestion. Features are not yet assessed.",
      });
      overlay.reports = overlay.reports.map((item) =>
        item.id === current.id ? { ...item, status, facilityId } : item,
      );
    }
  }

  writeOverlay(overlay);
  return loadSnapshot();
}

export function loadRole(): PlatformRole {
  if (!canUseStorage()) {
    return "public";
  }
  const value = window.localStorage.getItem(ROLE_KEY);
  if (value === "organisation" || value === "admin" || value === "government" || value === "public") {
    return value;
  }
  return "public";
}

export function persistRole(role: PlatformRole): void {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(ROLE_KEY, role);
}

export function loadActiveOrganisationId(): string | null {
  if (!canUseStorage()) {
    return null;
  }
  return window.localStorage.getItem(ORG_KEY);
}

export function persistActiveOrganisationId(id: string | null): void {
  if (!canUseStorage()) {
    return;
  }
  if (!id) {
    window.localStorage.removeItem(ORG_KEY);
    return;
  }
  window.localStorage.setItem(ORG_KEY, id);
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
