import { describe, expect, it, vi } from "vitest";
import { ensureCreemCustomerBinding } from "./creem-customer-binding";

const userId = "7b71e614-2c80-447b-af6a-20cb854bbb00";
const email = "account@example.invalid";
const customer = { object: "customer", id: "cust_fixture", external_id: userId, email, mode: "test" };
const settings = { apiKey: "creem_test_fixture", apiBase: "https://test-api.creem.io", mode: "test" as const };

function fixture() {
  const transport = vi.fn<typeof fetch>();
  const read = vi.fn<() => Promise<string | null>>().mockResolvedValue(null);
  const bind = vi.fn<() => Promise<boolean>>().mockResolvedValue(true);
  const verifiedEmail = vi.fn<() => Promise<string>>().mockResolvedValue(email);
  const args = { userId, settings, verifiedEmail };
  const ensure = () => ensureCreemCustomerBinding(args, { transport, store: { read, bind } });
  return { transport, read, bind, verifiedEmail, ensure };
}

const missing = () => Response.json({ status: 404, error: "Not Found" }, { status: 404 });

describe("Creem 客户绑定", () => {
  it("首次结账按站点邮箱定位，缺失时创建并绑定到用户和当前环境", async () => {
    const f = fixture();
    f.transport.mockResolvedValueOnce(missing()).mockResolvedValueOnce(Response.json(customer));
    await expect(f.ensure()).resolves.toBe(customer.id);
    expect(f.transport.mock.calls.map(([url, init]) => [String(url), init?.method])).toEqual([
      [`https://test-api.creem.io/v1/customers?email=${encodeURIComponent(email)}`, "GET"],
      ["https://test-api.creem.io/v1/customers", "POST"],
    ]);
    expect(JSON.parse(String(f.transport.mock.calls[1]?.[1]?.body))).toEqual({ email, external_id: userId });
    expect(f.bind).toHaveBeenCalledExactlyOnceWith(userId, "test", customer.id);
  });

  it("创建回执丢失时只按邮箱恢复同一客户", async () => {
    const f = fixture();
    f.transport.mockResolvedValueOnce(missing()).mockRejectedValueOnce(new Error("timeout")).mockResolvedValueOnce(Response.json(customer));
    await expect(f.ensure()).resolves.toBe(customer.id);
    expect(f.transport.mock.calls.map(([, init]) => init?.method)).toEqual(["GET", "POST", "GET"]);
    expect(f.bind).toHaveBeenCalledTimes(1);
  });

  it.each([{ external_id: "other-user" }, { external_id: null }, { mode: "prod" }, { email: "other@example.invalid" }])(
    "拒绝邮箱查询命中但客户身份不一致的记录 %j", async mismatch => {
      const f = fixture();
      f.transport.mockResolvedValueOnce(Response.json({ ...customer, ...mismatch }));
      await expect(f.ensure()).rejects.toMatchObject({ message: "creem_customer_identity_conflict" });
      expect(f.transport).toHaveBeenCalledTimes(1);
      expect(f.bind).not.toHaveBeenCalled();
    },
  );

  it("已有绑定按 ID 核验，邮箱变更不触发新的客户创建", async () => {
    const f = fixture();
    f.read.mockResolvedValueOnce(customer.id);
    f.transport.mockResolvedValueOnce(Response.json(customer));
    await expect(f.ensure()).resolves.toBe(customer.id);
    expect(f.transport).toHaveBeenCalledExactlyOnceWith(expect.stringContaining(`customer_id=${customer.id}`), expect.objectContaining({ method: "GET" }));
    expect(f.verifiedEmail).not.toHaveBeenCalled();
    expect(f.bind).not.toHaveBeenCalled();
  });

  it("用户或应用环境已持有不同绑定时拒绝覆盖", async () => {
    const f = fixture();
    f.transport.mockResolvedValueOnce(Response.json(customer));
    f.bind.mockResolvedValueOnce(false);
    f.read.mockResolvedValueOnce(null).mockResolvedValueOnce("cust_other");
    await expect(f.ensure()).rejects.toMatchObject({ message: "creem_customer_identity_conflict" });
  });

  it("并发写入同一身份时复用胜出的绑定", async () => {
    const f = fixture();
    f.transport.mockResolvedValueOnce(Response.json(customer));
    f.bind.mockResolvedValueOnce(false);
    f.read.mockResolvedValueOnce(null).mockResolvedValueOnce(customer.id);
    await expect(f.ensure()).resolves.toBe(customer.id);
  });

  it("没有核验邮箱时不联系 Creem", async () => {
    const f = fixture();
    f.verifiedEmail.mockRejectedValueOnce(new Error("creem_customer_email_unverified"));
    await expect(f.ensure()).rejects.toMatchObject({ message: "creem_customer_email_unverified" });
    expect(f.transport).not.toHaveBeenCalled();
  });
});
