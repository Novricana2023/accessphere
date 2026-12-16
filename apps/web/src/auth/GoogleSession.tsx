import { getGoogleClientId, getOwnerEmails } from "@/config/env";
import { usePlatform } from "@/platform/PlatformContext";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  decodeGoogleCredential,
  loadGoogleUser,
  persistGoogleUser,
  resolveGoogleAccess,
  type GoogleAccess,
  type GoogleUser,
} from "./googleIdentity";

interface GoogleSessionValue {
  clientId: string | null;
  user: GoogleUser | null;
  access: GoogleAccess;
  acceptCredential: (credential: string) => void;
  signOut: () => void;
}

const GoogleSessionContext = createContext<GoogleSessionValue | null>(null);

export function GoogleSessionProvider({ children }: { children: ReactNode }) {
  const { snapshot, setRole, setActiveOrganisationId } = usePlatform();
  const [user, setUser] = useState<GoogleUser | null>(() => loadGoogleUser());
  const clientId = getGoogleClientId();
  const ownerEmails = useMemo(() => getOwnerEmails(), []);

  const access = useMemo(
    () =>
      user
        ? resolveGoogleAccess(user.email, snapshot.organisations, ownerEmails)
        : ({ kind: "public" } as const),
    [ownerEmails, snapshot.organisations, user],
  );

  useEffect(() => {
    if (!user) {
      return;
    }
    if (access.kind === "admin") {
      setRole("admin");
      return;
    }
    if (access.kind === "organisation") {
      setRole("organisation");
      setActiveOrganisationId(access.organisationId);
    }
  }, [access, setActiveOrganisationId, setRole, user]);

  const acceptCredential = useCallback((credential: string) => {
    const next = decodeGoogleCredential(credential);
    if (!next) {
      return;
    }
    persistGoogleUser(next);
    setUser(next);
  }, []);

  const signOut = useCallback(() => {
    window.google?.accounts.id.disableAutoSelect();
    persistGoogleUser(null);
    setUser(null);
    setRole("public");
    setActiveOrganisationId(null);
  }, [setActiveOrganisationId, setRole]);

  const value = useMemo(
    () => ({ clientId, user, access, acceptCredential, signOut }),
    [acceptCredential, access, clientId, signOut, user],
  );

  return <GoogleSessionContext.Provider value={value}>{children}</GoogleSessionContext.Provider>;
}

export function useGoogleSession(): GoogleSessionValue {
  const value = useContext(GoogleSessionContext);
  if (!value) {
    throw new Error("useGoogleSession must be used within GoogleSessionProvider");
  }
  return value;
}
