import { isCheckoutEnabled } from "@/lib/launch-flags";
import { creemModeForKey } from "@/lib/payments/creem-customer-binding";
import { getPlan, planByCreemProductId } from "@/lib/payments/plans";

// 仅服务端消费者调用；配置值不进入页面属性或错误响应。
export function billingConfiguration() {
  if (!isCheckoutEnabled()) return null;
  const plan = getPlan("credits_100");
  const apiKey = process.env.CREEM_API_KEY;
  const webhookSecret = process.env.CREEM_WEBHOOK_SECRET;
  if (!plan?.creemProductId?.trim() || !apiKey?.trim() || !webhookSecret?.trim()) return null;

  const mode = plan.wallet ? creemModeForKey(apiKey) : undefined;
  const generationBase = mode === "test" ? "https://test-api.creem.io" : "https://api.creem.io";
  const apiBase = process.env.CREEM_API_BASE ?? generationBase;
  if (!["https://api.creem.io", "https://test-api.creem.io"].includes(apiBase)) return null;
  if (plan.wallet && (!mode || apiBase !== generationBase ||
    mode !== creemModeForKey(process.env.CREEM_MEDIA_API_KEY) ||
    (process.env.VERCEL_ENV === "production" && mode !== "prod") ||
    !/^prod_[\w-]+$/.test(plan.creemProductId) || !planByCreemProductId(plan.creemProductId))) return null;

  try {
    const site = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "");
    if (site.username || site.password || site.href !== `${site.origin}/` ||
        !(site.protocol === "https:" || (site.protocol === "http:" && ["localhost", "127.0.0.1"].includes(site.hostname)))) return null;
    return { plan, apiKey, webhookSecret, apiBase, mode, siteUrl: site.origin };
  } catch { return null; }
}
