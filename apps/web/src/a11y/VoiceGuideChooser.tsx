import { Button } from "@/components/ui/button";
import { useEffect, useRef } from "react";
import type { VoiceGuideChoice } from "./voiceGuide";

export function VoiceGuideChooser({
  onChoose,
}: {
  onChoose: (choice: VoiceGuideChoice) => void;
}) {
  const voiceRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    voiceRef.current?.focus();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/55 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="voice-guide-title"
        className="w-full max-w-lg rounded-lg border border-border bg-surface p-6 shadow-md"
      >
        <p className="text-sm font-semibold tracking-[0.14em] text-accent uppercase">Accessphere</p>
        <h2 id="voice-guide-title" className="mt-2 font-display text-3xl font-medium text-navy">
          How should this speak?
        </h2>
        <p className="mt-3 text-base leading-relaxed text-fg-muted">
          Voice says “Welcome to Accessphere. How can I help you?” and reads the buttons on each
          page. Quiet stays silent.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button ref={voiceRef} className="sm:flex-1" onClick={() => onChoose("voice")}>
            Voice
          </Button>
          <Button variant="secondary" className="sm:flex-1" onClick={() => onChoose("quiet")}>
            Quiet
          </Button>
        </div>
      </div>
    </div>
  );
}
