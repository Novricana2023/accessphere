import { describe, expect, it } from "vitest";

/** Canonical client routes (must match `src/app/routes.tsx` and Vercel SPA rewrites). */
export const APP_ROUTE_PATHS = [
  "/",
  "/map",
  "/assist",
  "/facilities",
  "/community",
  "/institutions",
  "/intelligence",
  "/data",
  "/reports",
  "/about",
  "/vision",
  "/read",
  "/navigate",
  "/sign",
  "/settings",
  "/communicate",
] as const;

describe("frontend routes", () => {
  it("lists all primary SPA paths for deployment verification", () => {
    expect(APP_ROUTE_PATHS).toHaveLength(16);
    expect(new Set(APP_ROUTE_PATHS).size).toBe(APP_ROUTE_PATHS.length);
  });
});
