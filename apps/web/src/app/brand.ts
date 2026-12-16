export const APP_NAME = "Accessphere";

/** Header wordmark. */
export const APP_HEADER_TITLE = APP_NAME;

/** PWA manifest short name (≤12 characters recommended). */
export const APP_NAME_SHORT = "Accessphere";

export const APP_TAGLINE = "Accessibility Intelligence for Africa.";

export const APP_DESCRIPTION =
  "AI-powered accessibility intelligence connecting people, public infrastructure, institutions, and governments to advance disability inclusion across Africa.";

export function appDocumentTitle(section?: string): string {
  if (!section) return APP_NAME;
  return `${APP_NAME} | ${section}`;
}
