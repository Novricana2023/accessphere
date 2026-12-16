import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  loadActiveOrganisationId,
  loadRole,
  loadSnapshot,
  persistActiveOrganisationId,
  persistAssessment,
  persistCommitment,
  persistFacility,
  persistOrganisation,
  persistReport,
  persistRole,
  reviewReport,
  type PlatformSnapshot,
} from "./store";
import type {
  AssessmentRecord,
  CommunityReport,
  FacilityRecord,
  InclusionCommitment,
  OrganisationRecord,
  PlatformRole,
} from "./types";

interface PlatformContextValue {
  snapshot: PlatformSnapshot;
  role: PlatformRole;
  activeOrganisationId: string | null;
  setRole: (role: PlatformRole) => void;
  setActiveOrganisationId: (id: string | null) => void;
  addOrganisation: (record: OrganisationRecord) => void;
  saveOrganisation: (record: OrganisationRecord) => void;
  addFacility: (record: FacilityRecord) => void;
  saveAssessment: (record: AssessmentRecord) => void;
  addReport: (record: CommunityReport) => void;
  addCommitment: (record: InclusionCommitment) => void;
  reviewReportStatus: (id: string, status: CommunityReport["status"]) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<PlatformSnapshot>(() => loadSnapshot());
  const [role, setRoleState] = useState<PlatformRole>(() => loadRole());
  const [activeOrganisationId, setActiveOrganisationState] = useState<string | null>(() =>
    loadActiveOrganisationId(),
  );

  const setRole = useCallback((next: PlatformRole) => {
    persistRole(next);
    setRoleState(next);
  }, []);

  const setActiveOrganisationId = useCallback((id: string | null) => {
    persistActiveOrganisationId(id);
    setActiveOrganisationState(id);
  }, []);

  const addOrganisation = useCallback((record: OrganisationRecord) => {
    setSnapshot(persistOrganisation(record));
    persistActiveOrganisationId(record.id);
    setActiveOrganisationState(record.id);
    persistRole("organisation");
    setRoleState("organisation");
  }, []);

  const saveOrganisation = useCallback((record: OrganisationRecord) => {
    setSnapshot(persistOrganisation(record));
  }, []);

  const addFacility = useCallback((record: FacilityRecord) => {
    setSnapshot(persistFacility(record));
  }, []);

  const saveAssessment = useCallback((record: AssessmentRecord) => {
    setSnapshot(persistAssessment(record));
  }, []);

  const addReport = useCallback((record: CommunityReport) => {
    setSnapshot(persistReport(record));
  }, []);

  const reviewReportStatus = useCallback((id: string, status: CommunityReport["status"]) => {
    setSnapshot(reviewReport(id, status));
  }, []);

  const addCommitment = useCallback((record: InclusionCommitment) => {
    setSnapshot(persistCommitment(record));
  }, []);

  const value = useMemo(
    () => ({
      snapshot,
      role,
      activeOrganisationId,
      setRole,
      setActiveOrganisationId,
      addOrganisation,
      saveOrganisation,
      addFacility,
      saveAssessment,
      addReport,
      addCommitment,
      reviewReportStatus,
    }),
    [
      activeOrganisationId,
      addCommitment,
      addFacility,
      addOrganisation,
      saveOrganisation,
      addReport,
      reviewReportStatus,
      role,
      saveAssessment,
      setActiveOrganisationId,
      setRole,
      snapshot,
    ],
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform(): PlatformContextValue {
  const value = useContext(PlatformContext);
  if (!value) {
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return value;
}
