export type PlanSlug = "free" | "pro" | "creator";
export type BillingInterval = "month" | "year";
export type RegionCode = "NG" | "US" | "GB" | "EU" | "IN" | "GH" | "ZA";

export interface RegionalPriceEntry {
  code: RegionCode;
  countryName: string;
  flag: string;
  currency: string;
  symbol: string;
  provider: "paystack" | "stripe";
  isLaunchLive: boolean;
  note: string;
  /** Integer minor units (e.g. kobo, cents) */
  proMonthlyMinor: number;
  proAnnualMinor: number;
  creatorMonthlyMinor: number;
  creatorAnnualMinor: number;
  /** Pre-formatted display strings for consistent presentation */
  display: {
    free: string;
    proMonth: string;
    proYear: string;
    proYearMonthlyEq: string;
    creatorMonth: string;
    creatorYear: string;
    creatorYearMonthlyEq: string;
  };
}

export const REGIONAL_PRICING_CATALOG: Record<RegionCode, RegionalPriceEntry> = {
  NG: {
    code: "NG",
    countryName: "Nigeria",
    flag: "🇳🇬",
    currency: "NGN",
    symbol: "₦",
    provider: "paystack",
    isLaunchLive: true,
    note: "Confirmed launch pricing in Nigerian Naira (NGN). Billed securely via Paystack Hosted Checkout.",
    proMonthlyMinor: 800_000,
    proAnnualMinor: 8_000_000,
    creatorMonthlyMinor: 2_500_000,
    creatorAnnualMinor: 25_000_000,
    display: {
      free: "₦0",
      proMonth: "₦8,000",
      proYear: "₦80,000",
      proYearMonthlyEq: "₦6,667",
      creatorMonth: "₦25,000",
      creatorYear: "₦250,000",
      creatorYearMonthlyEq: "₦20,833",
    },
  },
  US: {
    code: "US",
    countryName: "United States",
    flag: "🇺🇸",
    currency: "USD",
    symbol: "$",
    provider: "stripe",
    isLaunchLive: false,
    note: "Provisional USD regional pricing. International Stripe Billing activates in Stage 7.",
    proMonthlyMinor: 799,
    proAnnualMinor: 7990,
    creatorMonthlyMinor: 1900,
    creatorAnnualMinor: 19000,
    display: {
      free: "$0",
      proMonth: "$7.99",
      proYear: "$79.90",
      proYearMonthlyEq: "$6.66",
      creatorMonth: "$19.00",
      creatorYear: "$190.00",
      creatorYearMonthlyEq: "$15.83",
    },
  },
  GB: {
    code: "GB",
    countryName: "United Kingdom",
    flag: "🇬🇧",
    currency: "GBP",
    symbol: "£",
    provider: "stripe",
    isLaunchLive: false,
    note: "Provisional GBP regional pricing. International Stripe Billing activates in Stage 7.",
    proMonthlyMinor: 699,
    proAnnualMinor: 6990,
    creatorMonthlyMinor: 1599,
    creatorAnnualMinor: 15990,
    display: {
      free: "£0",
      proMonth: "£6.99",
      proYear: "£69.90",
      proYearMonthlyEq: "£5.83",
      creatorMonth: "£15.99",
      creatorYear: "£159.90",
      creatorYearMonthlyEq: "£13.33",
    },
  },
  EU: {
    code: "EU",
    countryName: "Eurozone",
    flag: "🇪🇺",
    currency: "EUR",
    symbol: "€",
    provider: "stripe",
    isLaunchLive: false,
    note: "Provisional EUR regional pricing. International Stripe Billing activates in Stage 7.",
    proMonthlyMinor: 799,
    proAnnualMinor: 7990,
    creatorMonthlyMinor: 1900,
    creatorAnnualMinor: 19000,
    display: {
      free: "€0",
      proMonth: "€7.99",
      proYear: "€79.90",
      proYearMonthlyEq: "€6.66",
      creatorMonth: "€19.00",
      creatorYear: "€190.00",
      creatorYearMonthlyEq: "€15.83",
    },
  },
  IN: {
    code: "IN",
    countryName: "India",
    flag: "🇮🇳",
    currency: "INR",
    symbol: "₹",
    provider: "stripe",
    isLaunchLive: false,
    note: "Provisional INR regional pricing ahead of India payment rail launch.",
    proMonthlyMinor: 39_900,
    proAnnualMinor: 399_000,
    creatorMonthlyMinor: 129_900,
    creatorAnnualMinor: 1_299_000,
    display: {
      free: "₹0",
      proMonth: "₹399",
      proYear: "₹3,990",
      proYearMonthlyEq: "₹333",
      creatorMonth: "₹1,299",
      creatorYear: "₹12,990",
      creatorYearMonthlyEq: "₹1,083",
    },
  },
  GH: {
    code: "GH",
    countryName: "Ghana",
    flag: "🇬🇭",
    currency: "GHS",
    symbol: "GH₵",
    provider: "paystack",
    isLaunchLive: false,
    note: "Provisional GHS regional pricing via Paystack Ghana expansion.",
    proMonthlyMinor: 7500,
    proAnnualMinor: 75_000,
    creatorMonthlyMinor: 20_000,
    creatorAnnualMinor: 200_000,
    display: {
      free: "GH₵0",
      proMonth: "GH₵75",
      proYear: "GH₵750",
      proYearMonthlyEq: "GH₵63",
      creatorMonth: "GH₵200",
      creatorYear: "GH₵2,000",
      creatorYearMonthlyEq: "GH₵167",
    },
  },
  ZA: {
    code: "ZA",
    countryName: "South Africa",
    flag: "🇿🇦",
    currency: "ZAR",
    symbol: "R",
    provider: "paystack",
    isLaunchLive: false,
    note: "Provisional ZAR regional pricing via Paystack South Africa expansion.",
    proMonthlyMinor: 11_900,
    proAnnualMinor: 119_000,
    creatorMonthlyMinor: 29_900,
    creatorAnnualMinor: 299_000,
    display: {
      free: "R0",
      proMonth: "R119",
      proYear: "R1,190",
      proYearMonthlyEq: "R99",
      creatorMonth: "R299",
      creatorYear: "R2,990",
      creatorYearMonthlyEq: "R249",
    },
  },
};

export const SUPPORTED_REGIONS: RegionCode[] = ["NG", "US", "GB", "EU", "IN", "GH", "ZA"];
