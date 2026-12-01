import { sql } from "drizzle-orm";
import type { Locale } from "@/lib/i18n";
import type { BrowPreviewSource } from "@/lib/brow-preview";

export function browPreviewIncrement(source: BrowPreviewSource, locale: Locale) {
  return sql`
    INSERT INTO public.brow_preview_daily (day, locale, source, total)
    SELECT (now() AT TIME ZONE 'Asia/Shanghai')::date, ${locale}, ${source}, 1
    WHERE pg_try_advisory_xact_lock(20261201, 5301)
    ON CONFLICT (day, locale, source)
    DO UPDATE SET total = brow_preview_daily.total + 1
    WHERE brow_preview_daily.total < 2000
    RETURNING 1 AS recorded
  `;
}

export async function recordBrowPreview(source: BrowPreviewSource, locale: Locale) {
  const { db } = await import("@/db/client");
  // 全实例共享非阻塞写入门；繁忙时丢弃统计，不让请求排队占用业务数据库。
  const rows = await db.execute(browPreviewIncrement(source, locale));
  return rows.length === 1;
}
