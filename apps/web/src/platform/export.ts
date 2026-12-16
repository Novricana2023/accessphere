import { COUNTRIES } from "./countries";
import type { PlatformSnapshot } from "./store";
import type { FacilityCategory, FacilityRecord } from "./types";
import { CATEGORY_LABELS, PROVENANCE_LABELS } from "./types";

export interface PublicFacilityRow {
  id: string;
  name: string;
  category: string;
  country: string;
  region: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  provenance: string;
  lastUpdated: string;
  demonstration: boolean;
  wheelchairAccess: string;
  accessibleToilet: string;
  elevator: string;
  signLanguageSupport: string;
  accessiblePathways: string;
}

export function publicFacilityRows(
  snapshot: PlatformSnapshot,
  filters?: { country?: string; category?: FacilityCategory | "all" },
): PublicFacilityRow[] {
  return snapshot.facilities
    .filter((facility) => {
      if (filters?.country && filters.country !== "all" && facility.countryCode !== filters.country) {
        return false;
      }
      if (filters?.category && filters.category !== "all" && facility.category !== filters.category) {
        return false;
      }
      return true;
    })
    .map((facility) => toPublicRow(facility));
}

function toPublicRow(facility: FacilityRecord): PublicFacilityRow {
  const country = COUNTRIES.find((item) => item.code === facility.countryCode)?.name ?? facility.countryCode;
  return {
    id: facility.id,
    name: facility.name,
    category: CATEGORY_LABELS[facility.category],
    country,
    region: facility.region,
    city: facility.city,
    address: facility.address,
    latitude: facility.lat,
    longitude: facility.lng,
    provenance: PROVENANCE_LABELS[facility.provenance],
    lastUpdated: facility.lastUpdated,
    demonstration: facility.demo,
    wheelchairAccess: facility.features.wheelchairAccess,
    accessibleToilet: facility.features.accessibleToilet,
    elevator: facility.features.elevator,
    signLanguageSupport: facility.features.signLanguageSupport,
    accessiblePathways: facility.features.accessiblePathways,
  };
}

export function rowsToCsv(rows: object[]): string {
  if (rows.length === 0) {
    return "";
  }
  const headers = Object.keys(rows[0] as Record<string, unknown>);
  const lines = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((header) => {
          const value = String((row as Record<string, unknown>)[header] ?? "");
          return `"${value.replace(/"/g, '""')}"`;
        })
        .join(","),
    ),
  ];
  return lines.join("\n");
}

export function downloadText(filename: string, contents: string, mime: string): void {
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

