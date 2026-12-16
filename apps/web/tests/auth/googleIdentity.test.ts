import { describe, expect, it } from "vitest";
import { decodeGoogleCredential, resolveGoogleAccess } from "@/auth/googleIdentity";

function credential(payload: object): string {
  const json = JSON.stringify(payload);
  const body = btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  return `header.${body}.sig`;
}

describe("decodeGoogleCredential", () => {
  it("reads the profile fields from a Google ID token payload", () => {
    const user = decodeGoogleCredential(
      credential({ sub: "123", email: "ada@example.com", name: "Ada", picture: "https://example.com/a.png" }),
    );
    expect(user).toEqual({
      sub: "123",
      email: "ada@example.com",
      name: "Ada",
      picture: "https://example.com/a.png",
    });
  });

  it("returns null when the payload is not a token", () => {
    expect(decodeGoogleCredential("not-a-token")).toBeNull();
  });
});

describe("resolveGoogleAccess", () => {
  const organisations = [{ id: "org-1", contactEmail: "demo.kch@accessphere.example" }];

  it("treats a configured owner email as the full institutional view", () => {
    expect(resolveGoogleAccess("Owner@Gmail.com", organisations, ["owner@gmail.com"])).toEqual({
      kind: "admin",
    });
  });

  it("matches an institution contact email", () => {
    expect(resolveGoogleAccess("demo.kch@accessphere.example", organisations, [])).toEqual({
      kind: "organisation",
      organisationId: "org-1",
    });
  });

  it("keeps everyone else on the public map", () => {
    expect(resolveGoogleAccess("visitor@gmail.com", organisations, [])).toEqual({ kind: "public" });
  });
});
