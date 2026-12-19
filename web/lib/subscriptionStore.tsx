"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  BillingCycle,
  DEFAULT_MOCK_USAGE,
  DemoSubscriptionState,
  PLAN_BY_ID,
  PlanDefinition,
  PlanId,
  UsageSnapshot,
  buildNextRenewalDateIso,
  createDefaultDemoState,
} from "@/lib/subscriptions";

// Non-sensitive prototype state only. Never store payment, card, or bank information here.
const STORAGE_KEY = "farmiq_demo_subscription";

type ToastState = { id: number; tone: "success" | "info"; title: string; message: string } | null;

type SubscriptionContextValue = {
  state: DemoSubscriptionState;
  plan: PlanDefinition;
  hydrated: boolean;
  toast: ToastState;
  dismissToast: () => void;
  setBillingCycle: (billing: BillingCycle) => void;
  activatePlan: (planId: PlanId, billing: BillingCycle) => Promise<void>;
  cancelDemoSubscription: () => Promise<void>;
  resumeDemoSubscription: () => Promise<void>;
  setDemoUsage: (patch: Partial<UsageSnapshot>) => void;
  incrementDemoUsage: (field: keyof UsageSnapshot, by?: number) => void;
  resetDemoState: () => void;
};

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

function isValidState(value: unknown): value is DemoSubscriptionState {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<DemoSubscriptionState>;
  if (!v.planId || !(v.planId in PLAN_BY_ID)) return false;
  if (v.billing !== "monthly" && v.billing !== "yearly") return false;
  if (v.status !== "active" && v.status !== "cancelled_demo") return false;
  if (!v.usage || typeof v.usage !== "object") return false;
  return (
    typeof v.usage.aiQuestionsUsed === "number" &&
    typeof v.usage.imageDiagnosesUsed === "number" &&
    typeof v.usage.savedReportsUsed === "number" &&
    typeof v.renewalDateIso === "string"
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoSubscriptionState>(() => createDefaultDemoState());
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValidState(parsed)) setState(parsed);
      }
    } catch {
      // Ignore malformed demo state and keep defaults.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-mode failures.
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((tone: "success" | "info", title: string, message: string) => {
    setToast({ id: Date.now(), tone, title, message });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const setBillingCycle = useCallback((billing: BillingCycle) => {
    setState((prev) => ({
      ...prev,
      billing,
      renewalDateIso: buildNextRenewalDateIso(billing),
      updatedAtIso: new Date().toISOString(),
    }));
  }, []);

  const activatePlan = useCallback(
    async (planId: PlanId, billing: BillingCycle) => {
      await wait(650);
      const nextPlan = PLAN_BY_ID[planId];
      const nextAlloc = nextPlan.allocations;
      setState((prev) => ({
        planId,
        billing: planId === "free" ? "monthly" : billing,
        status: "active",
        renewalDateIso: buildNextRenewalDateIso(planId === "free" ? "monthly" : billing),
        usage: {
          aiQuestionsUsed:
            prev.planId === planId
              ? prev.usage.aiQuestionsUsed
              : Math.min(prev.usage.aiQuestionsUsed, nextAlloc.aiQuestionsPerMonth),
          imageDiagnosesUsed:
            prev.planId === planId
              ? prev.usage.imageDiagnosesUsed
              : Math.min(prev.usage.imageDiagnosesUsed, nextAlloc.imageDiagnosesPerMonth),
          savedReportsUsed:
            prev.planId === planId
              ? prev.usage.savedReportsUsed
              : Math.min(prev.usage.savedReportsUsed, nextAlloc.savedReports),
        },
        updatedAtIso: new Date().toISOString(),
      }));
      showToast(
        "success",
        `${nextPlan.name} activated (Demo mode)`,
        "Your prototype plan and monthly allocations have been updated. No real payment was processed."
      );
    },
    [showToast]
  );

  const cancelDemoSubscription = useCallback(async () => {
    await wait(500);
    setState((prev) => ({
      ...prev,
      status: "cancelled_demo",
      updatedAtIso: new Date().toISOString(),
    }));
    showToast(
      "info",
      "Demo subscription marked cancelled",
      "This is a frontend simulation only — no real billing subscription exists or was cancelled."
    );
  }, [showToast]);

  const resumeDemoSubscription = useCallback(async () => {
    await wait(450);
    setState((prev) => ({
      ...prev,
      status: "active",
      renewalDateIso: buildNextRenewalDateIso(prev.billing),
      updatedAtIso: new Date().toISOString(),
    }));
    showToast(
      "success",
      "Demo subscription resumed",
      "Your simulated plan status is active again. No real payment was processed."
    );
  }, [showToast]);

  const setDemoUsage = useCallback((patch: Partial<UsageSnapshot>) => {
    setState((prev) => ({
      ...prev,
      usage: {
        aiQuestionsUsed: Math.max(0, patch.aiQuestionsUsed ?? prev.usage.aiQuestionsUsed),
        imageDiagnosesUsed: Math.max(0, patch.imageDiagnosesUsed ?? prev.usage.imageDiagnosesUsed),
        savedReportsUsed: Math.max(0, patch.savedReportsUsed ?? prev.usage.savedReportsUsed),
      },
      updatedAtIso: new Date().toISOString(),
    }));
  }, []);

  const incrementDemoUsage = useCallback((field: keyof UsageSnapshot, by = 1) => {
    setState((prev) => ({
      ...prev,
      usage: {
        ...prev.usage,
        [field]: Math.max(0, prev.usage[field] + by),
      },
      updatedAtIso: new Date().toISOString(),
    }));
  }, []);

  const resetDemoState = useCallback(() => {
    const fresh = createDefaultDemoState();
    setState({ ...fresh, usage: { ...DEFAULT_MOCK_USAGE.free } });
    showToast("info", "Demo state reset", "Returned to FarmIQ Free with default prototype usage.");
  }, [showToast]);

  const value = useMemo<SubscriptionContextValue>(
    () => ({
      state,
      plan: PLAN_BY_ID[state.planId],
      hydrated,
      toast,
      dismissToast,
      setBillingCycle,
      activatePlan,
      cancelDemoSubscription,
      resumeDemoSubscription,
      setDemoUsage,
      incrementDemoUsage,
      resetDemoState,
    }),
    [
      state,
      hydrated,
      toast,
      dismissToast,
      setBillingCycle,
      activatePlan,
      cancelDemoSubscription,
      resumeDemoSubscription,
      setDemoUsage,
      incrementDemoUsage,
      resetDemoState,
    ]
  );

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-stone-200 bg-white p-4 shadow-lg"
        >
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                toast.tone === "success" ? "bg-leaf-soft text-leaf" : "bg-sky-100 text-sky-900"
              }`}
              aria-hidden="true"
            >
              {toast.tone === "success" ? "✓" : "i"}
            </span>
            <div className="flex-1">
              <p className="font-bold text-ink">{toast.title}</p>
              <p className="mt-0.5 text-sm text-muted">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="rounded-lg px-2 py-1 text-sm font-bold text-muted hover:bg-stone-100 hover:text-ink"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error("useSubscription must be used inside SubscriptionProvider");
  return ctx;
}
