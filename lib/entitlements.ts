import { auth } from "@clerk/nextjs/server";
import { PLANS, PlanKey } from "./plans";

/**
 * Returns the current user's plan and entitlements.
 * Gates by Clerk plan and feature slugs.
 */
export async function getEntitlements() {
  const { has } = await auth();

  // Entitlement logic: check for 'pro' plan slug, default to 'free'
  const planKey: PlanKey = has({ plan: "pro" }) ? "pro" : "free";
  const plan = PLANS[planKey];

  return {
    planId: plan.id,
    planName: plan.name,
    monthlyGenerations: plan.monthlyGenerations,
    maxVariations: plan.maxVariations,
    hasFourVariations: plan.features.includes("four_variations"),
    hasHdDownload: plan.features.includes("hd_download"),
    hasFullHistory: plan.features.includes("full_history"),
  };
}
