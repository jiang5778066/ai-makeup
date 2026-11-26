import { afterEach, beforeEach, expect, it, vi } from "vitest";
const fetchMock = vi.fn();
beforeEach(() => { vi.resetModules(); vi.stubGlobal("fetch", fetchMock); fetchMock.mockReset(); vi.stubEnv("ENABLE_CHECKOUT", "1"); vi.stubEnv("DISABLE_CHECKOUT", "0"); vi.stubEnv("CREEM_WEBHOOK_SECRET", "synthetic"); vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://makeup.example"); vi.stubEnv("CREEM_API_KEY", "synthetic"); vi.stubEnv("CREEM_PRODUCT_CREDITS_100", "prod_test"); vi.stubEnv("CREEM_API_BASE", "https://api.creem.io"); });
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
async function checkout(requestId = "checkout-stable", attemptId = "00000000-0000-4000-8000-000000000001") { const {createCreemCheckout}=await import("./creem-checkout"); const {getPlan}=await import("./plans"); return createCreemCheckout({plan:getPlan("credits_100")!,userId:"user_1",email:"test@example.com",siteUrl:"https://makeup.example",locale:"zh-CN",requestId,attemptId}); }
it("透传已持久化request_id与attempt且固定本地化返回页", async () => {
 fetchMock.mockResolvedValue({ok:true,json:async()=>({checkout_url:"https://www.creem.io/payment/test"})});
 await checkout(); await checkout(); await checkout("checkout-new","00000000-0000-4000-8000-000000000002"); const bodies=fetchMock.mock.calls.map(c=>JSON.parse(c[1].body));
 expect(bodies[0].request_id).toBe("checkout-stable"); expect(bodies[1].request_id).toBe("checkout-stable"); expect(bodies[2].request_id).toBe("checkout-new"); expect(bodies[0].metadata.attemptId).toBe("00000000-0000-4000-8000-000000000001");
 expect(bodies[0].success_url).toBe("https://makeup.example/zh-CN/billing/return");
 expect(bodies[0].product_id).toBe("prod_test");
});
it.each(["https://evil.example/pay","javascript:alert(1)","https://checkout.creem.io.evil.example/pay","http://checkout.creem.io/pay","https://user:pass@www.creem.io/pay"])("拒绝不可信 checkout URL %s",async url=>{ fetchMock.mockResolvedValue({ok:true,json:async()=>({checkout_url:url})}); await expect(checkout()).rejects.toThrow("creem_invalid_checkout_url"); });
it("上游失败不把正文带到错误",async()=>{ fetchMock.mockResolvedValue({ok:false,status:400,text:async()=>"private-key"}); await expect(checkout()).rejects.toThrow(/^creem_checkout_failed$/); });
it("拒绝任意供应商 API origin",async()=>{vi.stubEnv("CREEM_API_BASE","https://evil.example");await expect(checkout()).rejects.toThrow("creem_unconfigured");expect(fetchMock).not.toHaveBeenCalled();});

const bindCustomer = vi.hoisted(() => vi.fn());
vi.mock(import("./creem-customer-binding"), async (original) => ({ ...await original(), ensureCreemCustomerBinding: bindCustomer }));
const verifyCustomer = vi.hoisted(() => vi.fn());
vi.mock("./creem-media-payment", () => ({ creemMediaClient: () => ({
  mode: process.env.CREEM_MEDIA_API_KEY?.startsWith("creem_test_") ? "test" : "prod", generation: { verifyCustomer },
}) }));
const getUser = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({ getCurrentUser: getUser }));

function generationSettings() {
  vi.stubEnv("CREEM_PRODUCT_GENERATION_CREDITS_100", "prod_generation");
  vi.stubEnv("CREEM_API_KEY", "creem_test_fixture");
  vi.stubEnv("CREEM_MEDIA_API_KEY", "creem_test_media_fixture");
  vi.stubEnv("CREEM_API_BASE", "https://test-api.creem.io");
  vi.stubEnv("VERCEL_ENV", "preview");
  bindCustomer.mockReset();
  verifyCustomer.mockReset();
  getUser.mockReset();
}

it("新商品在已核验邮箱下绑定客户并以客户 ID 发起独立商品结账", async () => {
  generationSettings();
  getUser.mockResolvedValue({ id: "user_1", email: "test@example.com", email_confirmed_at: "2026-11-26T00:00:00Z" });
  bindCustomer.mockImplementation(async ({ verifiedEmail }) => {
    expect(await verifiedEmail()).toBe("test@example.com");
    return "cust_bound";
  });
  fetchMock.mockResolvedValue(Response.json({ checkout_url: "https://www.creem.io/payment/test", mode: "test", customer: { id: "cust_bound" } }));
  await expect(checkout()).resolves.toBe("https://www.creem.io/payment/test");
  expect(bindCustomer).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ userId: "user_1", settings: expect.objectContaining({ mode: "test" }) }));
  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({ product_id: "prod_generation", customer: { id: "cust_bound" }, request_id: "checkout-stable" });
  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)).customer).toEqual({ id: "cust_bound" });
});

it("新商品拒绝未核验邮箱且不发结账请求", async () => {
  generationSettings();
  getUser.mockResolvedValue({ id: "user_1", email: "test@example.com" });
  bindCustomer.mockImplementation(async ({ verifiedEmail }) => verifiedEmail());
  const { CreemCheckoutNotSentError } = await import("./creem-checkout");
  await expect(checkout()).rejects.toBeInstanceOf(CreemCheckoutNotSentError);
  expect(fetchMock).not.toHaveBeenCalled();
});

it("新结账拒绝错误环境或客户的回执", async () => {
  generationSettings();
  bindCustomer.mockResolvedValue("cust_bound");
  for (const mismatch of [{ mode: "prod" }, { customer: { id: "cust_other" } }]) {
    fetchMock.mockResolvedValueOnce(Response.json({ checkout_url: "https://www.creem.io/payment/test", mode: "test", customer: { id: "cust_bound" }, ...mismatch }));
    await expect(checkout()).rejects.toThrow("creem_checkout_identity_conflict");
  }
});

it("新旧商品共享站内套餐 ID 并按供应商 ID 分别解析", async () => {
  generationSettings();
  const { getPlan, planByCreemProductId } = await import("./plans");
  expect(getPlan("credits_100")).toMatchObject({ id: "credits_100", creemProductId: "prod_generation", wallet: "generation" });
  expect(planByCreemProductId("prod_generation")?.wallet).toBe("generation");
  expect(planByCreemProductId("prod_test")).toMatchObject({ id: "credits_100", creemProductId: "prod_test" });
  expect(planByCreemProductId("prod_test")?.wallet).toBeUndefined();
});

it.each([
  ["CREEM_API_BASE", "https://api.creem.io"],
  ["CREEM_API_KEY", "creem_live_fixture"],
  ["CREEM_MEDIA_API_KEY", "creem_live_media_fixture"],
  ["CREEM_MEDIA_API_KEY", ""],
  ["VERCEL_ENV", "production"],
  ["CREEM_PRODUCT_CREDITS_100", "prod_generation"],
])("新商品配置拒绝环境或商品冲突 %s=%s", async (key, value) => {
  generationSettings();
  vi.stubEnv(key, value);
  await expect(checkout()).rejects.toThrow("creem_unconfigured");
  expect(fetchMock).not.toHaveBeenCalled();
  expect(bindCustomer).not.toHaveBeenCalled();
});


it("正式新商品接受相同环境的两把正式密钥", async () => {
  generationSettings();
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("CREEM_API_BASE", "https://api.creem.io");
  vi.stubEnv("CREEM_API_KEY", "creem_fixture");
  vi.stubEnv("CREEM_MEDIA_API_KEY", "creem_media_fixture");
  bindCustomer.mockResolvedValue("cust_bound");
  fetchMock.mockResolvedValue(Response.json({ checkout_url: "https://www.creem.io/payment/test", mode: "prod", customer: "cust_bound" }));
  await expect(checkout()).resolves.toBe("https://www.creem.io/payment/test");
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith("https://api.creem.io/v1/checkouts", expect.objectContaining({ method: "POST" }));
});

it("媒体密钥无法核验同一客户时不发起结账", async () => {
  generationSettings();
  bindCustomer.mockResolvedValue("cust_bound");
  verifyCustomer.mockRejectedValue(Error("媒体密钥属于另一商户"));
  const { CreemCheckoutNotSentError } = await import("./creem-checkout");
  await expect(checkout()).rejects.toBeInstanceOf(CreemCheckoutNotSentError);
  expect(verifyCustomer).toHaveBeenCalledExactlyOnceWith("cust_bound", "user_1");
  expect(fetchMock).not.toHaveBeenCalled();
});
