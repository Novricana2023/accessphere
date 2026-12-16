import type { AfricanCountryCode, CountryRecord } from "./types";

export const COUNTRIES: CountryRecord[] = [
  { code: "MW", name: "Malawi", capital: "Lilongwe", center: [-13.2543, 34.3015], zoom: 7 },
  { code: "KE", name: "Kenya", capital: "Nairobi", center: [-1.2864, 36.8172], zoom: 6 },
  { code: "ZA", name: "South Africa", capital: "Pretoria", center: [-28.4793, 24.6727], zoom: 5 },
  { code: "GH", name: "Ghana", capital: "Accra", center: [7.9465, -1.0232], zoom: 6 },
  { code: "RW", name: "Rwanda", capital: "Kigali", center: [-1.9403, 29.8739], zoom: 8 },
  { code: "NG", name: "Nigeria", capital: "Abuja", center: [9.082, 8.6753], zoom: 6 },
  { code: "TZ", name: "Tanzania", capital: "Dodoma", center: [-6.369, 34.8888], zoom: 6 },
  { code: "UG", name: "Uganda", capital: "Kampala", center: [1.3733, 32.2903], zoom: 7 },
  { code: "ET", name: "Ethiopia", capital: "Addis Ababa", center: [9.145, 40.4897], zoom: 6 },
  { code: "SN", name: "Senegal", capital: "Dakar", center: [14.4974, -14.4524], zoom: 6 },
];

export function countryByCode(code: AfricanCountryCode): CountryRecord {
  const found = COUNTRIES.find((item) => item.code === code);
  if (!found) {
    throw new Error(`Unknown country ${code}`);
  }
  return found;
}
