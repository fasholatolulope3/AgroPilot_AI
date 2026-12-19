export type PlanId = "free" | "plus" | "professional";
export type BillingCycle = "monthly" | "yearly";
export type SubscriptionStatus = "active" | "cancelled_demo";

export type PlanAllocations = {
  aiQuestionsPerMonth: number;
  imageDiagnosesPerMonth: number;
  savedReports: number;
  farmProfiles: number;
};

export type PlanDefinition = {
  id: PlanId;
  name: string;
  shortName: string;
  tagline: string;
  audience: string;
  monthlyPriceNGN: number;
  highlighted?: boolean;
  badge?: string;
  allocations: PlanAllocations;
  features: string[];
  ctaLabel: string;
};

export type UsageSnapshot = {
  aiQuestionsUsed: number;
  imageDiagnosesUsed: number;
  savedReportsUsed: number;
};

export type DemoSubscriptionState = {
  planId: PlanId;
  billing: BillingCycle;
  status: SubscriptionStatus;
  renewalDateIso: string;
  usage: UsageSnapshot;
  updatedAtIso: string;
};

export const YEARLY_DISCOUNT_RATE = 0.15;

export const PLANS: PlanDefinition[] = [
  {
    id: "free",
    name: "FarmIQ Free",
    shortName: "Free",
    tagline: "Essential crop guidance to get started with FarmIQ.",
    audience: "Smallholder farmers and new users exploring FarmIQ.",
    monthlyPriceNGN: 0,
    allocations: {
      aiQuestionsPerMonth: 10,
      imageDiagnosesPerMonth: 3,
      savedReports: 5,
      farmProfiles: 1,
    },
    features: [
      "10 AI agricultural questions monthly (prototype allocation)",
      "3 crop image diagnoses monthly (prototype allocation)",
      "Up to 5 saved reports",
      "Basic crop disease information",
      "Basic weather intelligence",
      "Access to general agricultural knowledge",
      "Basic AI recommendations",
    ],
    ctaLabel: "Choose Free",
  },
  {
    id: "plus",
    name: "FarmIQ Plus",
    shortName: "Plus",
    tagline: "More answers, more photo checks, and voice assistance every month.",
    audience: "Active farmers who need regular agricultural assistance.",
    monthlyPriceNGN: 2500,
    highlighted: true,
    badge: "Most Popular",
    allocations: {
      aiQuestionsPerMonth: 100,
      imageDiagnosesPerMonth: 30,
      savedReports: 50,
      farmProfiles: 2,
    },
    features: [
      "100 AI agricultural questions monthly (prototype allocation)",
      "30 crop image diagnoses monthly (prototype allocation)",
      "Advanced crop disease assessments",
      "Detailed agricultural recommendations",
      "Voice input and AI voice responses",
      "Extended diagnosis history (up to 50 saved reports)",
      "Personalized farming insights",
      "Access to advanced agricultural guidance",
      "Priority AI processing where supported",
    ],
    ctaLabel: "Upgrade to Plus",
  },
  {
    id: "professional",
    name: "FarmIQ Professional",
    shortName: "Professional",
    tagline: "High-volume intelligence and multi-farm oversight for commercial teams.",
    audience: "Commercial farmers and farm managers.",
    monthlyPriceNGN: 7500,
    allocations: {
      aiQuestionsPerMonth: 500,
      imageDiagnosesPerMonth: 150,
      savedReports: 250,
      farmProfiles: 10,
    },
    features: [
      "500 AI agricultural questions monthly (prototype allocation)",
      "150 crop image diagnoses monthly (prototype allocation)",
      "Advanced crop diagnosis & detailed agricultural reports",
      "Voice-enabled AI assistance",
      "Multiple farm profiles (planned)",
      "Advanced farm insights",
      "Extended reporting and history (up to 250 saved reports)",
      "Farm management tools where implemented",
      "Priority support",
    ],
    ctaLabel: "Upgrade to Professional",
  },
];

export const PLAN_BY_ID: Record<PlanId, PlanDefinition> = {
  free: PLANS[0],
  plus: PLANS[1],
  professional: PLANS[2],
};

export const PLAN_ORDER: PlanId[] = ["free", "plus", "professional"];

export function getPlan(id: PlanId): PlanDefinition {
  return PLAN_BY_ID[id] ?? PLAN_BY_ID.free;
}

export function isUpgrade(from: PlanId, to: PlanId): boolean {
  return PLAN_ORDER.indexOf(to) > PLAN_ORDER.indexOf(from);
}

export function calcYearlyTotalNGN(monthlyPriceNGN: number): number {
  if (monthlyPriceNGN <= 0) return 0;
  return Math.round(monthlyPriceNGN * 12 * (1 - YEARLY_DISCOUNT_RATE));
}

export function calcYearlyMonthlyEquivalentNGN(monthlyPriceNGN: number): number {
  if (monthlyPriceNGN <= 0) return 0;
  return Math.round(calcYearlyTotalNGN(monthlyPriceNGN) / 12);
}

export function getPayableAmountNGN(plan: PlanDefinition, billing: BillingCycle): number {
  if (plan.monthlyPriceNGN <= 0) return 0;
  return billing === "yearly" ? calcYearlyTotalNGN(plan.monthlyPriceNGN) : plan.monthlyPriceNGN;
}

export function getDisplayMonthlyPriceNGN(plan: PlanDefinition, billing: BillingCycle): number {
  if (plan.monthlyPriceNGN <= 0) return 0;
  return billing === "yearly" ? calcYearlyMonthlyEquivalentNGN(plan.monthlyPriceNGN) : plan.monthlyPriceNGN;
}

export function getYearlySavingsNGN(plan: PlanDefinition): number {
  if (plan.monthlyPriceNGN <= 0) return 0;
  return plan.monthlyPriceNGN * 12 - calcYearlyTotalNGN(plan.monthlyPriceNGN);
}

export function formatNGN(amount: number): string {
  return `₦${Math.round(amount).toLocaleString("en-NG")}`;
}

export type UsageLevel = "ok" | "warning" | "limit";

export function getUsageRatio(used: number, limit: number): number {
  if (limit <= 0) return 0;
  return Math.min(1, Math.max(0, used / limit));
}

export function getUsagePercent(used: number, limit: number): number {
  return Math.round(getUsageRatio(used, limit) * 100);
}

export function getUsageLevel(used: number, limit: number): UsageLevel {
  if (limit <= 0) return "ok";
  if (used >= limit) return "limit";
  if (used / limit >= 0.75) return "warning";
  return "ok";
}

export function getNextRecommendedPlan(current: PlanId): PlanDefinition | null {
  if (current === "free") return PLAN_BY_ID.plus;
  if (current === "plus") return PLAN_BY_ID.professional;
  return null;
}

export function buildNextRenewalDateIso(billing: BillingCycle, from = new Date()): string {
  const next = new Date(from);
  if (billing === "yearly") next.setFullYear(next.getFullYear() + 1);
  else next.setDate(next.getDate() + 30);
  return next.toISOString();
}

export function formatDisplayDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-NG", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export const DEFAULT_MOCK_USAGE: Record<PlanId, UsageSnapshot> = {
  free: { aiQuestionsUsed: 8, imageDiagnosesUsed: 2, savedReportsUsed: 3 },
  plus: { aiQuestionsUsed: 65, imageDiagnosesUsed: 12, savedReportsUsed: 18 },
  professional: { aiQuestionsUsed: 142, imageDiagnosesUsed: 38, savedReportsUsed: 44 },
};

export function createDefaultDemoState(): DemoSubscriptionState {
  const now = new Date();
  return {
    planId: "free",
    billing: "monthly",
    status: "active",
    renewalDateIso: buildNextRenewalDateIso("monthly", now),
    usage: { ...DEFAULT_MOCK_USAGE.free },
    updatedAtIso: now.toISOString(),
  };
}

export const PLANNED_PAYMENT_INFO = {
  provider: "Paystack",
  note: "Planned future payment integration. Not connected in this prototype.",
  methods: ["Debit Card", "Bank Transfer", "USSD", "Bank Account"],
};

export const ORGANIZATION_CAPABILITIES = [
  "Manage multiple farmers under one workspace",
  "Organization-wide dashboard and overview",
  "Consolidated agricultural reporting",
  "Farmer activity and case follow-up insights",
  "Group subscription management",
  "Regional farm monitoring",
];

export const FEATURE_GATES = {
  voice: {
    label: "Voice input & AI voice responses",
    requiredPlan: "plus" as PlanId,
    description:
      "Voice interaction is included in FarmIQ Plus and Professional in the proposed tier structure. You can still test the existing browser voice controls in this demo.",
  },
  priority: {
    label: "Priority AI processing",
    requiredPlan: "plus" as PlanId,
    description:
      "Faster queue handling during peak farming seasons is planned for FarmIQ Plus and Professional subscribers.",
  },
  multiFarm: {
    label: "Multiple farm profiles",
    requiredPlan: "professional" as PlanId,
    description:
      "Managing several farm locations and crop teams under one account is planned for FarmIQ Professional.",
  },
  detailedReports: {
    label: "Detailed agricultural reports",
    requiredPlan: "professional" as PlanId,
    description:
      "Extended downloadable farm health reports and historical comparisons are planned for FarmIQ Professional.",
  },
};

export const COMPARISON_ROWS: {
  label: string;
  values: Record<PlanId, string | boolean>;
}[] = [
  {
    label: "AI agricultural questions / month",
    values: { free: "10", plus: "100", professional: "500" },
  },
  {
    label: "Crop image diagnoses / month",
    values: { free: "3", plus: "30", professional: "150" },
  },
  {
    label: "Saved diagnosis reports",
    values: { free: "5", plus: "50", professional: "250" },
  },
  {
    label: "Basic crop disease & weather intelligence",
    values: { free: true, plus: true, professional: true },
  },
  {
    label: "Advanced crop disease assessments",
    values: { free: false, plus: true, professional: true },
  },
  {
    label: "Voice input & AI voice responses",
    values: { free: false, plus: true, professional: true },
  },
  {
    label: "Personalized farming insights",
    values: { free: false, plus: true, professional: true },
  },
  {
    label: "Priority AI processing (planned)",
    values: { free: false, plus: true, professional: true },
  },
  {
    label: "Multiple farm profiles (planned)",
    values: { free: false, plus: false, professional: true },
  },
  {
    label: "Priority support",
    values: { free: false, plus: false, professional: true },
  },
];
