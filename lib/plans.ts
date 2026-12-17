export type PlanKey = "free" | "pro";

export interface Plan {
  id: PlanKey;
  name: string;
  monthlyGenerations: number;
  maxVariations: number;
  features: string[];
}

export const PLANS: Record<PlanKey, Plan> = {
  free: {
    id: "free",
    name: "Free",
    monthlyGenerations: 10000, // Testing: disabled 10 generation limit
    maxVariations: 2,
    features: [],
  },
  pro: {
    id: "pro",
    name: "Pro",
    monthlyGenerations: 200,
    maxVariations: 4,
    features: ["four_variations", "hd_download", "full_history"],
  },
};
