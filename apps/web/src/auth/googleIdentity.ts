export interface GoogleUser {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

export type GoogleAccess =
  | { kind: "admin" }
  | { kind: "organisation"; organisationId: string }
  | { kind: "public" };

const STORAGE_KEY = "accessphere-google-user";

export function decodeGoogleCredential(credential: string): GoogleUser | null {
  const part = credential.split(".")[1];
  if (!part) {
    return null;
  }
  try {
    const padded = part.replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(padded)) as {
      sub?: string;
      email?: string;
      name?: string;
      picture?: string;
    };
    if (!json.sub || !json.email) {
      return null;
    }
    return {
      sub: json.sub,
      email: json.email,
      name: json.name?.trim() || json.email,
      picture: json.picture,
    };
  } catch {
    return null;
  }
}

export function resolveGoogleAccess(
  email: string,
  organisations: { id: string; contactEmail: string }[],
  ownerEmails: string[],
): GoogleAccess {
  const normalized = email.trim().toLowerCase();
  if (ownerEmails.includes(normalized)) {
    return { kind: "admin" };
  }
  const organisation = organisations.find(
    (item) => item.contactEmail.trim().toLowerCase() === normalized,
  );
  if (organisation) {
    return { kind: "organisation", organisationId: organisation.id };
  }
  return { kind: "public" };
}

export function loadGoogleUser(): GoogleUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as GoogleUser;
    if (!parsed.sub || !parsed.email || !parsed.name) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function persistGoogleUser(user: GoogleUser | null): void {
  if (!user) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}
