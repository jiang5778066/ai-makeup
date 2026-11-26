import { and, eq } from "drizzle-orm";
import { creemCustomerBindings } from "@/db/schema";

export type CreemMode = "test" | "prod";
type CustomerSettings = { apiKey: string; apiBase: string; mode: CreemMode };
type CustomerStore = {
  read(userId: string, mode: CreemMode): Promise<string | null>;
  bind(userId: string, mode: CreemMode, customerId: string): Promise<boolean>;
};
type Binding = {
  userId: string;
  settings: CustomerSettings;
  verifiedEmail(): Promise<string>;
};

const customerIdPattern = /^cust_[A-Za-z0-9_-]{1,187}$/;
const store: CustomerStore = {
  async read(userId, mode) {
    const { db } = await import("@/db/client");
    const [row] = await db.select({ customerId: creemCustomerBindings.customerId }).from(creemCustomerBindings)
      .where(and(eq(creemCustomerBindings.userId, userId), eq(creemCustomerBindings.mode, mode))).limit(1);
    return row?.customerId ?? null;
  },
  async bind(userId, mode, customerId) {
    const { db } = await import("@/db/client");
    const [row] = await db.insert(creemCustomerBindings).values({ userId, mode, customerId })
      .onConflictDoNothing().returning({ customerId: creemCustomerBindings.customerId });
    return row?.customerId === customerId;
  },
};

export function creemModeForKey(key: string | undefined): CreemMode | undefined {
  if (key?.startsWith("creem_test_")) return /^creem_test_[\w-]+$/.test(key) ? "test" : undefined;
  return key && /^creem_[\w-]+$/.test(key) ? "prod" : undefined;
}

export async function ensureCreemCustomerBinding(
  { userId, settings, verifiedEmail }: Binding,
  { transport = fetch, store: repository = store }: { transport?: typeof fetch; store?: CustomerStore } = {},
) {
  const { apiKey, apiBase, mode } = settings;
  if (creemModeForKey(apiKey) !== mode || apiBase !== (mode === "test" ? "https://test-api.creem.io" : "https://api.creem.io")) {
    throw new Error("creem_customer_unavailable");
  }
  const request = async (query: URLSearchParams | null, email?: string) => {
    try {
      const response = await transport(`${apiBase}/v1/customers${query ? `?${query}` : ""}`, {
        method: email ? "POST" : "GET",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(5000),
        headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
        body: email ? JSON.stringify({ email, external_id: userId }) : undefined,
      });
      return { status: response.status, data: response.ok ? await response.json() as unknown : null };
    } catch {
      throw new Error("creem_customer_unavailable");
    }
  };
  const verify = (value: unknown, expected: { id?: string; email?: string }) => {
    const row = value as Record<string, unknown> | null;
    if (row?.object !== "customer" || typeof row.id !== "string" || !customerIdPattern.test(row.id) ||
        row.external_id !== userId || row.mode !== mode || (expected.id !== undefined && row.id !== expected.id) ||
        (expected.email !== undefined && (typeof row.email !== "string" || row.email.toLowerCase() !== expected.email.toLowerCase()))) {
      throw new Error("creem_customer_identity_conflict");
    }
    return row.id;
  };

  const existing = await repository.read(userId, mode);
  if (existing) {
    const response = await request(new URLSearchParams({ customer_id: existing }));
    if (response.status !== 200) throw new Error("creem_customer_unavailable");
    return verify(response.data, { id: existing });
  }

  const email = (await verifiedEmail()).trim();
  if (!/^[^\s@]+@[^\s@]+$/.test(email) || email.length > 254) throw new Error("creem_customer_email_unverified");
  const query = new URLSearchParams({ email });
  let result = await request(query);
  if (result.status === 404) {
    // 创建返回失败或响应丢失时按相同邮箱恢复，再核对外部用户身份。
    const created = await request(null, email).catch(() => null);
    result = created?.status === 200 ? created : await request(query);
  }
  if (result.status !== 200) throw new Error("creem_customer_unavailable");
  const customerId = verify(result.data, { email });
  if (!await repository.bind(userId, mode, customerId) && await repository.read(userId, mode) !== customerId) {
    throw new Error("creem_customer_identity_conflict");
  }
  return customerId;
}
