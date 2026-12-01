"use client";

import { browSamplePath, type BrowPreviewSource } from "@/lib/brow-preview";
import type { Locale } from "@/lib/i18n";
import { VirtualTryOn } from "./virtual-try-on";

function recordPreview(source: BrowPreviewSource, locale: Locale) {
  void fetch("/api/analytics/brow-preview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    body: JSON.stringify({ source, locale })
  }).catch(() => { /* 本地预览不依赖统计请求成功。 */ });
}

export function BrowPreviewStudio({ locale }: Readonly<{ locale: Locale }>) {
  return <VirtualTryOn locale={locale} browPreview={{ samplePath: browSamplePath, onPreview: (source) => recordPreview(source, locale) }} />;
}
