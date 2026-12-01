import { sql } from "drizzle-orm";
import type { Locale } from "@/lib/i18n";
import type { BrowPreviewSource } from "@/lib/brow-preview";

export function browPreviewIncrement(source: BrowPreviewSource, locale: Locale) {
  return sql`
    INSERT INTO public.brow_preview_daily (day, locale, source, total)
    VALUES ((now() AT TIME ZONE 'Asia/Shanghai')::date, ${locale}, ${source}, 1)
    ON CONFLICT (day, locale, source)
    DO UPDATE SET total = brow_preview_daily.total + 1
  `;
}

export async function recordBrowPreview(source: BrowPreviewSource, locale: Locale) {
  const { db } = await import("@/db/client");
  await db.execute(browPreviewIncrement(source, locale));
}
