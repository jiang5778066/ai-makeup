import { recordBrowPreview } from "@/lib/brow-preview-stats";
import { rateLimit } from "@/lib/rate-limit";

const maxBodyBytes = 128;
const response = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

async function readEvent(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let body = "";
  let bytes = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return JSON.parse(body + decoder.decode());
    bytes += value.byteLength;
    if (bytes > maxBodyBytes) { void reader.cancel().catch(() => {}); return null; }
    body += decoder.decode(value, { stream: true });
  }
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin || request.headers.get("sec-fetch-site") !== "same-origin") return response(403);
  if (request.headers.get("content-type")?.split(";", 1)[0].trim() !== "application/json") return response(415);
  const input = await readEvent(request).catch(() => null);
  if (!input || typeof input !== "object" || Object.keys(input).length !== 2 || !("source" in input) || !("locale" in input)) return response(400);
  const { source, locale } = input;
  if (source !== "sample" && source !== "photo" && source !== "camera") return response(400);
  if (locale !== "en" && locale !== "zh-CN") return response(400);
  // 每个进程只用一个预算桶，不记录 IP 或设备信息。
  if (!rateLimit("brow-preview-write", 120, 60_000).ok) return response(429);
  try {
    const recorded = await recordBrowPreview(source, locale);
    return response(recorded ? 204 : 429);
  } catch {
    console.warn("brow_preview_counter_write_failed");
    return response(503);
  }
}
