import { useGoogleSession } from "@/auth/GoogleSession";
import { FeatureStatusBadge } from "@/components/platform/FeatureStatusBadge";
import { Button } from "@/components/ui/button";
import { usePlatform } from "@/platform/PlatformContext";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

export function GoogleAccountBar() {
  const { clientId, user, access, acceptCredential, signOut } = useGoogleSession();
  const { snapshot } = usePlatform();
  const buttonHost = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!clientId || user) {
      return;
    }
    let cancelled = false;

    const render = () => {
      if (cancelled || !buttonHost.current || !window.google) {
        return;
      }
      buttonHost.current.replaceChildren();
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          acceptCredential(response.credential);
        },
      });
      window.google.accounts.id.renderButton(buttonHost.current, {
        theme: "outline",
        size: "large",
        text: "signin_with",
        shape: "rectangular",
        width: 260,
      });
    };

    const existing = document.querySelector<HTMLScriptElement>("script[data-google-gsi]");
    if (existing && window.google) {
      render();
      return () => {
        cancelled = true;
      };
    }
    const script = existing ?? document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.dataset.googleGsi = "true";
    script.addEventListener("load", render);
    if (!existing) {
      document.head.appendChild(script);
    }
    return () => {
      cancelled = true;
      script.removeEventListener("load", render);
    };
  }, [acceptCredential, clientId, user]);

  if (!clientId) {
    return null;
  }

  if (!user) {
    return <div ref={buttonHost} className="min-h-10" />;
  }

  const organisation =
    access.kind === "organisation"
      ? snapshot.organisations.find((item) => item.id === access.organisationId)
      : null;
  const places = organisation
    ? snapshot.facilities.filter((facility) => facility.organisationId === organisation.id)
    : access.kind === "admin"
      ? snapshot.facilities
      : [];

  return (
    <div className="min-w-0 flex-1 space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {user.picture ? (
          <img
            src={user.picture}
            alt=""
            width={36}
            height={36}
            className="size-9 rounded-full border border-border"
          />
        ) : null}
        <p className="text-sm text-fg">
          <span className="font-semibold">{user.name}</span>
          <span className="mt-0.5 block text-fg-muted">{user.email}</span>
        </p>
        <Button variant="secondary" size="compact" onClick={signOut}>
          Sign out
        </Button>
      </div>
      {organisation ? (
        <p className="text-sm text-fg-muted">
          Signed in as the contact for <span className="font-semibold text-fg">{organisation.name}</span>.
          The record below is what this institution has documented. It is not a legal certificate.
        </p>
      ) : access.kind === "admin" ? (
        <p className="text-sm text-fg-muted">
          This Google account is an owner of the demonstration. You can review every institution,
          report, and the navigation tools.
        </p>
      ) : (
        <p className="text-sm text-fg-muted">
          This Google account is not the contact for a registered institution. Navigation, reading,
          and the public map stay available.
        </p>
      )}
      {places.length > 0 && access.kind !== "public" ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {places.slice(0, access.kind === "admin" ? 4 : places.length).map((facility) => (
            <li key={facility.id} className="rounded-md border border-border bg-surface-inset px-3 py-2">
              <Link className="font-semibold text-navy no-underline" to={`/facilities/${facility.id}`}>
                {facility.name}
              </Link>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="text-xs text-fg-muted">Wheelchair</span>
                <FeatureStatusBadge status={facility.features.wheelchairAccess} />
                <span className="text-xs text-fg-muted">Pathways</span>
                <FeatureStatusBadge status={facility.features.accessiblePathways} />
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex flex-wrap gap-3 text-sm">
        <Link className="font-semibold text-accent" to="/navigate">
          Navigation and vision
        </Link>
        <Link className="font-semibold text-accent" to="/map">
          Accessibility map
        </Link>
        {access.kind !== "public" ? (
          <Link className="font-semibold text-accent" to="/institutions">
            Institutional dashboard
          </Link>
        ) : null}
      </div>
    </div>
  );
}
