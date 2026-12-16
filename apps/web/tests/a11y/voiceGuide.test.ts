import { describe, expect, it } from "vitest";
import { pageGuideSpeech, welcomeSpeech } from "@/a11y/voiceGuide";

describe("voice guide", () => {
  it("welcomes blind users and names the current options", () => {
    expect(welcomeSpeech("/")).toContain("Welcome to Accessphere. How can I help you?");
    expect(welcomeSpeech("/")).toContain("Open accessibility map");
  });

  it("stays specific to the page", () => {
    expect(pageGuideSpeech("/assist")).toContain("Start navigation");
    expect(pageGuideSpeech("/facilities/fac-kch-main")).toContain("Facility details");
  });
});
