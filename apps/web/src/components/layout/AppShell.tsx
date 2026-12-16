import { GoogleAccountBar } from "@/components/auth/GoogleAccountBar";
import { LiveRegion } from "@/a11y/LiveRegion";
import { SkipLink } from "@/a11y/SkipLink";
import { VoiceGuideChooser } from "@/a11y/VoiceGuideChooser";
import {
  pageGuideSpeech,
  readVoiceGuide,
  speakGuide,
  subscribeVoiceGuide,
  welcomeSpeech,
  writeVoiceGuide,
  type VoiceGuideChoice,
} from "@/a11y/voiceGuide";
import { ConnectivityBanner } from "@/components/pwa/ConnectivityBanner";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { SwUpdateBanner } from "@/components/pwa/SwUpdateBanner";
import { VoiceControl } from "@/components/VoiceControl";
import { Button } from "@/components/ui/button";
import { APP_HEADER_TITLE, APP_TAGLINE } from "@/app/brand";
import { useMaraSession, useMaraSpeechUi } from "@/app/runtime";
import { cn } from "@/lib/utils";
import { PLATFORM_NAV, ROLE_LABELS } from "@/platform/navigation";
import { usePlatform } from "@/platform/PlatformContext";
import type { PlatformRole } from "@/platform/types";
import { Menu, PanelLeftClose, PanelLeftOpen, Settings, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

const ASSIST_PATHS = new Set(["/vision", "/read", "/navigate", "/assist"]);

function modeLabel(mode: "idle" | "assist" | "communicate"): string | null {
  if (mode === "assist") {
    return "Assist";
  }
  if (mode === "communicate") {
    return "Sign language";
  }
  return null;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { mode, prefs, stop } = useMaraSession();
  const { assertiveMessage, politeMessage, assertiveNonce, politeNonce, lastAnnouncement } =
    useMaraSpeechUi();
  const { role, setRole } = usePlatform();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [guide, setGuide] = useState<VoiceGuideChoice | null>(() => readVoiceGuide());
  const welcomed = useRef(false);
  const skipRouteSpeech = useRef(false);

  useEffect(() => subscribeVoiceGuide(() => setGuide(readVoiceGuide())), []);

  useEffect(() => {
    if (guide !== "voice" || mode !== "idle") {
      return;
    }
    if (skipRouteSpeech.current) {
      skipRouteSpeech.current = false;
      return;
    }
    const text = welcomed.current
      ? pageGuideSpeech(location.pathname)
      : welcomeSpeech(location.pathname);
    welcomed.current = true;
    speakGuide(text);
  }, [guide, location.pathname, mode]);

  function chooseGuide(choice: VoiceGuideChoice) {
    writeVoiceGuide(choice);
    if (choice === "voice") {
      skipRouteSpeech.current = true;
      welcomed.current = true;
      speakGuide(welcomeSpeech(location.pathname));
    }
    setGuide(choice);
  }

  const liveEnabled = prefs.ttsMode === "aria-live" || prefs.ttsMode === "both";
  const showAssistVoice = ASSIST_PATHS.has(location.pathname);
  const runningLabel = modeLabel(mode);
  const wideMain =
    location.pathname === "/map" ||
    location.pathname === "/intelligence" ||
    location.pathname === "/data" ||
    location.pathname === "/reports";

  return (
    <div className="min-h-dvh overflow-x-hidden bg-bg text-fg">
      <SkipLink />
      <LiveRegion
        key={`assertive-${assertiveNonce}`}
        politeness="assertive"
        message={liveEnabled ? assertiveMessage : ""}
      />
      <LiveRegion
        key={`polite-${politeNonce}`}
        politeness="polite"
        message={liveEnabled ? politeMessage : ""}
      />

      <SwUpdateBanner />
      <InstallPrompt />
      <ConnectivityBanner />
      {guide === null ? <VoiceGuideChooser onChoose={chooseGuide} /> : null}

      <div className="flex min-h-dvh" inert={guide === null ? true : undefined}>
        {mobileOpen ? (
          <button
            type="button"
            className="fixed inset-0 z-30 bg-navy/50 md:hidden"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}

        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-40 flex w-[16.5rem] flex-col bg-navy text-primary-fg shadow-md transition-transform md:static md:translate-x-0",
            mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
            collapsed ? "md:w-[4.75rem]" : "md:w-[17rem]",
          )}
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-5">
            <Link
              to="/"
              className="min-w-0 text-primary-fg no-underline"
              onClick={() => setMobileOpen(false)}
            >
              <p className={cn("font-display text-xl font-medium tracking-tight", collapsed && "md:hidden")}>
                {APP_HEADER_TITLE}
              </p>
              <p className={cn("mt-1 text-xs leading-snug text-sage", collapsed && "md:hidden")}>{APP_TAGLINE}</p>
              {collapsed ? (
                <p className="hidden text-center font-display text-lg font-medium md:block" aria-hidden>
                  A
                </p>
              ) : null}
            </Link>
            <button
              type="button"
              className="hidden min-h-10 min-w-10 items-center justify-center rounded-md text-sage transition-colors [@media(hover:hover)]:hover:bg-white/10 [@media(hover:hover)]:hover:text-primary-fg md:inline-flex"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            >
              {collapsed ? (
                <PanelLeftOpen className="size-5" />
              ) : (
                <PanelLeftClose className="size-5" />
              )}
            </button>
            <button
              type="button"
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md text-primary-fg md:hidden"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-2" aria-label="Platform">
            <ul className="space-y-1">
              {PLATFORM_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === "/"}
                      onClick={() => setMobileOpen(false)}
                      title={item.label}
                      className={({ isActive }) =>
                        cn(
                          "flex min-h-11 items-center gap-3 rounded-md border-s-2 px-3 text-sm font-medium no-underline transition-colors",
                          isActive
                            ? "border-accent bg-primary-fg text-navy"
                            : "border-transparent text-sage [@media(hover:hover)]:hover:bg-white/10 [@media(hover:hover)]:hover:text-primary-fg",
                        )
                      }
                    >
                      <Icon className="size-5 shrink-0" aria-hidden />
                      <span className={cn(collapsed && "md:sr-only")}>{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={cn("border-t border-white/10 p-4", collapsed && "md:hidden")}>
            <label htmlFor="demo-role" className="text-xs font-semibold tracking-wide text-sage uppercase">
              Demonstration role
            </label>
            <select
              id="demo-role"
              className="mt-2 w-full rounded-md border border-white/15 bg-primary-fg px-2 py-2 text-sm text-fg"
              value={role}
              onChange={(event) => setRole(event.target.value as PlatformRole)}
            >
              {(Object.keys(ROLE_LABELS) as PlatformRole[]).map((key) => (
                <option key={key} value={key}>
                  {ROLE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-border bg-surface/90 shadow-sm backdrop-blur-sm pt-[max(0px,env(safe-area-inset-top))]">
            <div className="flex flex-col gap-3 px-4 py-3 ps-[max(1rem,env(safe-area-inset-left))] pe-[max(1rem,env(safe-area-inset-right))] sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-md border border-border-strong bg-surface md:hidden"
                    onClick={() => setMobileOpen(true)}
                    aria-label="Open navigation"
                  >
                    <Menu className="size-5" />
                  </button>
                  <p className="text-sm font-semibold text-fg-muted md:hidden">{APP_HEADER_TITLE}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {runningLabel ? (
                    <span
                      className="rounded-md border border-sage-deep/30 bg-sage px-3 py-2 text-sm font-semibold text-navy"
                      role="status"
                    >
                      {runningLabel}
                    </span>
                  ) : null}
                  {guide === "voice" ? (
                    <Button
                      variant="secondary"
                      onClick={() => speakGuide(pageGuideSpeech(location.pathname))}
                    >
                      Hear options
                    </Button>
                  ) : null}
                  <NavLink
                    to="/settings"
                    className={({ isActive }) =>
                      cn(
                        "inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-border-strong bg-surface px-4 text-base font-semibold text-fg no-underline transition-colors",
                        isActive
                          ? "border-primary bg-navy text-primary-fg"
                          : "[@media(hover:hover)]:hover:border-sage-deep [@media(hover:hover)]:hover:bg-sage",
                      )
                    }
                  >
                    <Settings className="size-5 shrink-0" aria-hidden />
                    Settings
                  </NavLink>
                  {mode !== "idle" ? (
                    <Button
                      variant="danger"
                      onClick={() => {
                        void stop();
                      }}
                    >
                      Stop session
                    </Button>
                  ) : null}
                </div>
              </div>
              <GoogleAccountBar />
              {showAssistVoice ? <VoiceControl /> : null}
              {location.pathname === "/sign" ? (
                <p className="text-base leading-relaxed text-fg-muted">
                  Voice commands are off on this screen. Use{" "}
                  <strong className="font-semibold text-fg">Start partner listening</strong> below
                  for captions.
                </p>
              ) : null}
            </div>
          </header>

          <main
            id="main-content"
            className={cn(
              "mx-auto w-full flex-1 px-4 py-8 ps-[max(1rem,env(safe-area-inset-left))] pe-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-10",
              wideMain ? "max-w-7xl" : "max-w-6xl",
            )}
          >
            {children}
          </main>

          {lastAnnouncement ? (
            <footer className="border-t border-border bg-surface-inset pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
                <p className="text-sm font-semibold text-fg-muted">Last spoken</p>
                <p className="mt-1 text-lg leading-relaxed text-fg" aria-live="off">
                  {lastAnnouncement}
                </p>
              </div>
            </footer>
          ) : null}
        </div>
      </div>
    </div>
  );
}
