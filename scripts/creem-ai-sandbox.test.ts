import { describe, expect, it, vi } from "vitest";
import { checkCreemAiSandbox } from "./creem-ai-sandbox";

const testKey = "creem_test_fixture";

describe("Creem AI 沙箱权限检查", () => {
  it("拒绝正式或缺失密钥，且没有网络请求", async () => {
    const transport = vi.fn<typeof fetch>();
    await expect(checkCreemAiSandbox("creem_fixture", transport)).rejects.toThrow("需要 Creem 测试密钥");
    await expect(checkCreemAiSandbox(undefined, transport)).rejects.toThrow("需要 Creem 测试密钥");
    expect(transport).not.toHaveBeenCalled();
  });

  it("单独报告商户基础 API 可达但两项权限被拒绝", async () => {
    const transport = vi.fn<typeof fetch>().mockImplementation(async url =>
      new Response(null, { status: String(url).includes("products/search") ? 200 : 403 }));
    expect(await checkCreemAiSandbox(testKey, transport)).toEqual({
      products: { status: 200, result: "ok" },
      customerCredits: { status: 403, result: "permission_denied" },
      moderation: { status: 403, result: "permission_denied" },
    });
    expect(transport).toHaveBeenCalledTimes(3);
    for (const [url, request] of transport.mock.calls) {
      expect(new URL(String(url)).origin).toBe("https://test-api.creem.io");
      expect(request?.redirect).toBe("error");
    }
  });

  it("响应包含有效审核结果时只返回状态，丢弃凭据和响应详情", async () => {
    const transport = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ items: [{ email: "private@example.invalid" }] }))
      .mockResolvedValueOnce(Response.json({ items: [{ id: "cca_private" }] }))
      .mockResolvedValueOnce(Response.json({ id: "result_private", object: "moderation_result", decision: "allow" }));
    const result = await checkCreemAiSandbox(testKey, transport);
    expect(result.moderation).toEqual({ status: 200, result: "ok" });
    expect(JSON.stringify(result)).not.toMatch(/private|fixture/);
    expect(transport.mock.calls[2]?.[1]).toMatchObject({ method: "POST" });
  });

  it("把意外审核结果和网络错误与授权成功区分开", async () => {
    const transport = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockRejectedValueOnce(new TypeError("failed"))
      .mockResolvedValueOnce(Response.json({ decision: "allow" }));
    expect(await checkCreemAiSandbox(testKey, transport)).toMatchObject({
      customerCredits: { status: null, result: "unavailable" },
      moderation: { status: 200, result: "invalid_response" },
    });
  });
});
