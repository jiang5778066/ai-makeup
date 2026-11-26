export type PlanId = "credits_100";

export type Plan = {
  id: PlanId;
  label: string;
  credits: number;
  priceUsd: number;
  oneTime: boolean;
  creemProductId?: string;
  wallet?: "generation";
};

const creditPack: Plan = { id: "credits_100", label: "100 credits pack", credits: 100, priceUsd: 8, oneTime: true };

function legacyPlan(): Plan {
  return { ...creditPack, creemProductId: process.env.CREEM_PRODUCT_CREDITS_100 };
}

function generationPlan(): Plan | null {
  const productId = process.env.CREEM_PRODUCT_GENERATION_CREDITS_100;
  return productId ? { ...creditPack, creemProductId: productId, wallet: "generation" } : null;
}

export function getPlan(planId: string): Plan | null {
  return planId === creditPack.id ? generationPlan() ?? legacyPlan() : null;
}

export function planByCreemProductId(productId: string): Plan | null {
  const generation = generationPlan();
  const legacy = legacyPlan();
  if (!productId || (generation && generation.creemProductId === legacy.creemProductId)) return null;
  return generation?.creemProductId === productId ? generation : legacy.creemProductId === productId ? legacy : null;
}

export const ALL_PLANS: Record<PlanId, Plan> = { credits_100: generationPlan() ?? legacyPlan() };
