import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { orders, creemWalletOrders } from "@/db/schema";

export async function readOwnBillingOrder(userId: string, providerOrderId: string) {
  const [order] = await db.select({ id: orders.id, status: orders.status, credits: orders.creditsAwarded })
    .from(orders).where(and(eq(orders.userId, userId), eq(orders.provider, "creem"), eq(orders.providerOrderId, providerOrderId))).limit(1);
  if (!order) return null;
  const [schema] = await db.execute(sql`SELECT to_regclass('public.creem_wallet_orders') IS NOT NULL AS ready`);
  if (!schema?.ready) return { ...order, wallet: null };
  const [wallet] = await db.select().from(creemWalletOrders).where(eq(creemWalletOrders.orderId, order.id)).limit(1);
  return { ...order, wallet: wallet ?? null };
}
