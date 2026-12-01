import { describe, expect, it, vi } from "vitest";
import { POST } from "./route";
import { recordBrowPreview } from "@/lib/brow-preview-stats";
import { rateLimit } from "@/lib/rate-limit";

vi.mock("@/lib/brow-preview-stats", () => ({ recordBrowPreview: vi.fn().mockResolvedValue(true) }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: vi.fn(() => ({ ok: true })) }));

const origin = "https://www.framekoi.com";
const eventRequest = (body: string, headers: Record<string, string> = {}) => new Request(`${origin}/api/analytics/brow-preview`, {
  method: "POST", body, headers: { "content-type": "application/json", origin, "sec-fetch-site": "same-origin", ...headers }
});

describe("眉色预览仅写入匿名日计数", () => {
  it("接受固定枚举，不依赖账号或 cookies", async () => {
    const response = await POST(eventRequest('{"source":"photo","locale":"zh-CN"}'));
    expect(response.status).toBe(204);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(recordBrowPreview).toHaveBeenCalledWith("photo", "zh-CN");
  });
  it("拒绝跨站、未知来源、附带用户数据和超长正文", async () => {
    vi.mocked(recordBrowPreview).mockClear();
    const body = '{"source":"photo","locale":"en"}';
    expect((await POST(eventRequest(body, {origin: "https://other.invalid"}))).status).toBe(403);
    expect((await POST(eventRequest('{"source":"other","locale":"en"}'))).status).toBe(400);
    expect((await POST(eventRequest('{"source":"photo","locale":"en","filename":"private.png"}'))).status).toBe(400);
    expect((await POST(eventRequest(body + " ".repeat(300)))).status).toBe(400);
    expect(recordBrowPreview).not.toHaveBeenCalled();
  });
  it("实例达到写入上限时不占用数据库连接", async () => {
    vi.mocked(recordBrowPreview).mockClear();
    vi.mocked(rateLimit).mockReturnValueOnce({ ok: false, remaining: 0, resetAt: 0 });
    expect((await POST(eventRequest('{"source":"camera","locale":"en"}'))).status).toBe(429);
    expect(recordBrowPreview).not.toHaveBeenCalled();
  });
  it("共享写入保护生效时返回限额状态", async () => {
    vi.mocked(recordBrowPreview).mockResolvedValueOnce(false);
    expect((await POST(eventRequest('{"source":"camera","locale":"en"}'))).status).toBe(429);
  });
});
