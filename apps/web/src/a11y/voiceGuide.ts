export type VoiceGuideChoice = "voice" | "quiet";

const STORAGE_KEY = "accessphere-voice-guide";
const CHANGE_EVENT = "accessphere-voice-guide";

const PAGE_OPTIONS: Record<string, string> = {
  "/": "Overview. Options: Open accessibility map, Use assistive communication, Navigation and vision, Read text aloud, Sign language, and Settings.",
  "/map": "Accessibility map. Options: Country, Category, Search, Map view, List view, then choose a facility.",
  "/assist": "Assistive communication. Options: Start navigation, Start reading, and Start sign language.",
  "/facilities": "Explore facilities. Options: filter the list, then open a facility.",
  "/community": "Community contributions. Options: describe a barrier and submit it for review.",
  "/institutions": "Institutional dashboard. Options: register an institution or update an assessment.",
  "/intelligence": "Government intelligence. Options: review the demonstration figures for the selected country.",
  "/data": "Open accessibility data. Options: download CSV or JSON.",
  "/reports": "Accessibility reports. Options: read a report, or review one if you are an administrator.",
  "/about": "About Accessphere. Options: Accessibility map, Assistive communication, Community contributions, and Open data.",
  "/navigate": "Navigation and vision. The camera speaks hazards while this is running. Options: start or stop the session.",
  "/read": "Read text aloud. Point the camera at print. Options: start or stop reading.",
  "/sign": "Sign language. Options: start signing, or start partner listening for captions.",
  "/settings": "Settings. Options: Voice guide or Quiet, text size, contrast, and speech.",
};

export function readVoiceGuide(): VoiceGuideChoice | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "voice" || value === "quiet") {
      return value;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeVoiceGuide(choice: VoiceGuideChoice): void {
  localStorage.setItem(STORAGE_KEY, choice);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeVoiceGuide(listener: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, listener);
  return () => window.removeEventListener(CHANGE_EVENT, listener);
}

export function pageGuideSpeech(pathname: string): string {
  if (PAGE_OPTIONS[pathname]) {
    return PAGE_OPTIONS[pathname];
  }
  if (pathname.startsWith("/facilities/")) {
    return "Facility details. Options: read each accessibility status, open the map, or report missing information.";
  }
  return "Accessphere. Press Tab to move through the buttons, then Enter to open one.";
}

export function welcomeSpeech(pathname: string): string {
  return `Welcome to Accessphere. How can I help you? I will read the options on each page. ${pageGuideSpeech(pathname)} Press Tab to move between buttons, then Enter to choose.`;
}

export function speakGuide(text: string): void {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en";
  utterance.rate = 1;
  window.speechSynthesis.speak(utterance);
}
