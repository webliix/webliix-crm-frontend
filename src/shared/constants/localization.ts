export interface CurrencyOption {
  code: string;
  symbol: string;
  label: string;
}

export interface TimezoneOption {
  value: string;
  label: string;
}

export const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: "INR", symbol: "₹", label: "INR (₹) — Indian Rupee" },
  { code: "USD", symbol: "$", label: "USD ($) — US Dollar" },
  { code: "EUR", symbol: "€", label: "EUR (€) — Euro" },
  { code: "GBP", symbol: "£", label: "GBP (£) — British Pound" },
  { code: "AED", symbol: "AED", label: "AED — UAE Dirham" },
  { code: "AUD", symbol: "A$", label: "AUD (A$) — Australian Dollar" },
  { code: "CAD", symbol: "C$", label: "CAD (C$) — Canadian Dollar" },
  { code: "SGD", symbol: "S$", label: "SGD (S$) — Singapore Dollar" },
];

export const TIMEZONE_OPTIONS: TimezoneOption[] = [
  { value: "Asia/Kolkata", label: "Asia/Kolkata (IST, UTC+05:30)" },
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
  { value: "America/New_York", label: "America/New_York (EST/EDT)" },
  { value: "America/Chicago", label: "America/Chicago (CST/CDT)" },
  { value: "America/Denver", label: "America/Denver (MST/MDT)" },
  { value: "America/Los_Angeles", label: "America/Los_Angeles (PST/PDT)" },
  { value: "America/Toronto", label: "America/Toronto (EST/EDT)" },
  { value: "Europe/London", label: "Europe/London (GMT/BST)" },
  { value: "Europe/Berlin", label: "Europe/Berlin (CET/CEST)" },
  { value: "Europe/Paris", label: "Europe/Paris (CET/CEST)" },
  { value: "Asia/Dubai", label: "Asia/Dubai (GST, UTC+04:00)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (SGT, UTC+08:00)" },
  { value: "Asia/Tokyo", label: "Asia/Tokyo (JST, UTC+09:00)" },
  { value: "Australia/Sydney", label: "Australia/Sydney (AEST/AEDT)" },
];

export function suggestLocalizationFromCountry(country?: string): {
  currency: string;
  timezone: string;
} {
  const c = (country || "").trim().toLowerCase();
  if (c === "india" || c === "in" || c === "ind") {
    return { currency: "INR", timezone: "Asia/Kolkata" };
  }
  if (c.includes("united kingdom") || c === "uk" || c === "gb") {
    return { currency: "GBP", timezone: "Europe/London" };
  }
  if (c.includes("uae") || c.includes("dubai") || c.includes("united arab emirates")) {
    return { currency: "AED", timezone: "Asia/Dubai" };
  }
  if (c.includes("singapore")) {
    return { currency: "SGD", timezone: "Asia/Singapore" };
  }
  if (c.includes("australia")) {
    return { currency: "AUD", timezone: "Australia/Sydney" };
  }
  if (c.includes("canada")) {
    return { currency: "CAD", timezone: "America/Toronto" };
  }
  if (c.includes("germany") || c.includes("france") || c.includes("spain") || c.includes("italy") || c.includes("netherlands")) {
    return { currency: "EUR", timezone: "Europe/Berlin" };
  }
  if (c.includes("united states") || c === "us" || c === "usa") {
    return { currency: "USD", timezone: "America/New_York" };
  }
  return { currency: "USD", timezone: "UTC" };
}
