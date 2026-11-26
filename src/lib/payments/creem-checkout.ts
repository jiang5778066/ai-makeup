import { billingConfiguration } from "@/lib/platform-billing-config";
import { trustedCheckoutUrl } from "@/lib/platform-billing-security";
import { ensureCreemCustomerBinding } from "./creem-customer-binding";
import { creemMediaClient } from "./creem-media-payment";
import type { Plan } from "./plans";

function receiptId(value: unknown) {
  return value && typeof value === "object" && "id" in value ? value.id : value;
}

export class CreemCheckoutNotSentError extends Error {
  constructor(error: unknown) {
    super(error instanceof Error && ["creem_customer_email_unverified", "creem_customer_identity_conflict"].includes(error.message)
      ? error.message : "creem_customer_unavailable");
  }
}

export async function createCreemCheckout(args: {
  plan: Plan;
  userId: string;
  email: string;
  siteUrl: string;
  locale?: string;
  requestId: string;
  attemptId: string;
}): Promise<string> {
  const config = billingConfiguration();
  if (!config || args.siteUrl !== config.siteUrl || args.plan.id !== config.plan.id ||
      args.plan.creemProductId !== config.plan.creemProductId || args.plan.wallet !== config.plan.wallet) {
    throw new Error("creem_unconfigured");
  }
  if (!args.requestId || !args.attemptId) throw new Error("creem_attempt_missing");
  const { apiKey, apiBase, mode } = config;
  const site = new URL(config.siteUrl);
  const customerId = mode ? await ensureCreemCustomerBinding({
    userId: args.userId,
    settings: { apiKey, apiBase, mode },
    async verifiedEmail() {
      const { getCurrentUser } = await import("@/lib/supabase/server");
      const user = await getCurrentUser();
      if (!user?.email || user.id !== args.userId || user.email.toLowerCase() !== args.email.toLowerCase() ||
          !user.email_confirmed_at || !Number.isFinite(Date.parse(user.email_confirmed_at))) {
        throw new Error("creem_customer_email_unverified");
      }
      return user.email;
    },
  }).catch((error: unknown) => { throw new CreemCheckoutNotSentError(error); }) : undefined;
  if (mode && customerId) {
    try {
      const client = creemMediaClient();
      if (!client || client.mode !== mode) throw new Error("creem_customer_unavailable");
      await client.generation.verifyCustomer(customerId, args.userId);
    } catch (error) {
      throw new CreemCheckoutNotSentError(error);
    }
  }
  const response = await fetch(`${apiBase}/v1/checkouts`, {
    method: "POST",
    cache: "no-store",
    ...(mode && { redirect: "error" }),
    signal: AbortSignal.timeout(12000),
    headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      product_id: args.plan.creemProductId,
      request_id: args.requestId,
      customer: customerId ? { id: customerId } : { email: args.email },
      success_url: `${site.origin}${args.locale === "zh-CN" ? "/zh-CN" : ""}/billing/return`,
      metadata: { userId: args.userId, planId: args.plan.id, attemptId: args.attemptId }
    })
  });
  if (!response.ok) throw new Error("creem_checkout_failed");
  const raw: unknown = await response.json();
  const data = raw && typeof raw === "object" ? raw as Record<string, unknown> : null;
  if (mode && (!data || data.mode !== mode || receiptId(data.customer) !== customerId ||
    (data.request_id !== undefined && data.request_id !== args.requestId) ||
    (data.product !== undefined && receiptId(data.product) !== args.plan.creemProductId))) {
    throw new Error("creem_checkout_identity_conflict");
  }
  const url = data?.checkout_url;
  if (!trustedCheckoutUrl(url)) throw new Error("creem_invalid_checkout_url");
  return url;
}
