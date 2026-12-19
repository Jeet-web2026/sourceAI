// ---------------------------------------------------------------------------
// Pricing config for SourceSense.ai
// Edit prices / features here — the UI reads everything from this file.
// ---------------------------------------------------------------------------

export type CurrencyCode =
  | "USD"
  | "INR"
  | "EUR"
  | "GBP"
  | "AUD"
  | "CAD"
  | "SGD"
  | "AED"
  | "JPY"

export type CurrencyOption = {
  code: CurrencyCode
  /** Shown in the dropdown */
  label: string
  /** BCP-47 locale used to format the number (₹1,499 vs ¥2,900, etc.) */
  locale: string
  flag: string
}

export const CURRENCIES: CurrencyOption[] = [
  { code: "USD", label: "US Dollar", locale: "en-US", flag: "🇺🇸" },
  { code: "INR", label: "Indian Rupee", locale: "en-IN", flag: "🇮🇳" },
  { code: "EUR", label: "Euro", locale: "de-DE", flag: "🇪🇺" },
  { code: "GBP", label: "British Pound", locale: "en-GB", flag: "🇬🇧" },
  { code: "AUD", label: "Australian Dollar", locale: "en-AU", flag: "🇦🇺" },
  { code: "CAD", label: "Canadian Dollar", locale: "en-CA", flag: "🇨🇦" },
  { code: "SGD", label: "Singapore Dollar", locale: "en-SG", flag: "🇸🇬" },
  { code: "AED", label: "UAE Dirham", locale: "en-AE", flag: "🇦🇪" },
  { code: "JPY", label: "Japanese Yen", locale: "ja-JP", flag: "🇯🇵" },
]

export const DEFAULT_CURRENCY: CurrencyCode = "USD"

/**
 * Fixed price per currency (monthly). Fixed "local" prices (₹1,499, not
 * $19 × today's rate) keep the numbers clean and match what you configure in
 * Stripe / Razorpay. Replace with your real numbers.
 */
export const PRO_MONTHLY_PRICE: Record<CurrencyCode, number> = {
  USD: 19,
  INR: 1499,
  EUR: 17,
  GBP: 15,
  AUD: 29,
  CAD: 25,
  SGD: 25,
  AED: 69,
  JPY: 2900,
}

export function formatPrice(amount: number, currency: CurrencyCode): string {
  const locale = CURRENCIES.find((c) => c.code === currency)?.locale ?? "en-US"
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

// ---------------------------------------------------------------------------
// Plans
// ---------------------------------------------------------------------------

export type PlanId = "free" | "pro" | "enterprise"
export type EnterpriseSize = "small" | "mid" | "large"

export const ENTERPRISE_SIZES: {
  id: EnterpriseSize
  label: string
  description: string
}[] = [
  {
    id: "small",
    label: "Small",
    description: "Up to 50 people getting started with shared document search.",
  },
  {
    id: "mid",
    label: "Mid",
    description: "Up to 250 people rolling out across several teams.",
  },
  {
    id: "large",
    label: "Large",
    description: "250+ people with advanced security and rollout needs.",
  },
]

export const FEATURES: Record<PlanId, string[]> = {
  free: [
    "Limited document uploads",
    "Ask questions in plain English",
    "Answers with sources",
    "1 user",
  ],
  pro: [
    "Everything in Free",
    "Higher upload limits",
    "Compare with earlier documents",
    "Risk highlights and reports",
    "Priority support",
  ],
  enterprise: [
    "Everything in Pro",
    "Team workspaces and roles",
    "Custom usage limits",
    "Security review support",
    "Dedicated onboarding",
  ],
}

// ---------------------------------------------------------------------------
// Country → currency
// ---------------------------------------------------------------------------

const EURO_COUNTRIES = [
  "AT", "BE", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR", "IE", "IT",
  "LT", "LU", "LV", "MT", "NL", "PT", "SI", "SK",
]

const COUNTRY_TO_CURRENCY: Record<string, CurrencyCode> = {
  US: "USD",
  IN: "INR",
  GB: "GBP",
  AU: "AUD",
  CA: "CAD",
  SG: "SGD",
  AE: "AED",
  JP: "JPY",
  ...Object.fromEntries(EURO_COUNTRIES.map((c) => [c, "EUR" as const])),
}

const STORAGE_KEY = "sourcesense:currency"

export function isCurrencyCode(value: unknown): value is CurrencyCode {
  return CURRENCIES.some((c) => c.code === value)
}

/**
 * Best-effort guess of the visitor's currency: saved choice → browser locale
 * region (en-IN → INR) → time zone → USD. Call on the client only.
 * For production, prefer a server-side geo header (e.g. `x-vercel-ip-country`,
 * `cf-ipcountry`) and pass it in as the initial currency.
 */
export function detectCurrency(): CurrencyCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isCurrencyCode(saved)) return saved
  } catch {
    /* storage unavailable */
  }

  for (const lang of navigator.languages ?? [navigator.language]) {
    const region = lang.split("-")[1]?.toUpperCase()
    if (region && COUNTRY_TO_CURRENCY[region]) return COUNTRY_TO_CURRENCY[region]
  }

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  if (tz === "Asia/Calcutta" || tz === "Asia/Kolkata") return "INR"

  return DEFAULT_CURRENCY
}

export function saveCurrency(code: CurrencyCode) {
  try {
    localStorage.setItem(STORAGE_KEY, code)
  } catch {
    /* storage unavailable */
  }
}