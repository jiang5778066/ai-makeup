import { pathToFileURL } from "node:url";

const sandboxOrigin = "https://test-api.creem.io";
const syntheticPrompt = "A paper boat drifts past a pebble on a quiet stream in soft daylight.";

type ProbeResult = {
  status: number | null;
  result: "ok" | "permission_denied" | "unauthorized" | "unexpected_status" | "unavailable" | "invalid_response";
};

async function probe(transport: typeof fetch, apiKey: string, path: string, checkModeration = false): Promise<ProbeResult> {
  let response: Response;
  try {
    response = await transport(new URL(path, sandboxOrigin), {
      method: checkModeration ? "POST" : "GET",
      headers: { "x-api-key": apiKey, "content-type": "application/json" },
      body: checkModeration ? JSON.stringify({ prompt: syntheticPrompt }) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return { status: null, result: "unavailable" };
  }
  const { status } = response;
  if (!response.ok || !checkModeration) {
    await response.body?.cancel().catch(() => undefined);
    if (response.ok) return { status, result: "ok" };
    if (status === 401) return { status, result: "unauthorized" };
    if (status === 403) return { status, result: "permission_denied" };
    return { status, result: "unexpected_status" };
  }
  const data: unknown = await response.json().catch(() => null);
  if (!data || typeof data !== "object" ||
      !("id" in data) || typeof data.id !== "string" || !data.id.trim() ||
      !("object" in data) || data.object !== "moderation_result" ||
      !("decision" in data) || typeof data.decision !== "string" || !["allow", "flag", "deny"].includes(data.decision)) {
    return { status, result: "invalid_response" };
  }
  return { status, result: "ok" };
}

export async function checkCreemAiSandbox(apiKey: string | undefined, transport: typeof fetch = fetch) {
  if (!apiKey || !/^creem_test_[\w-]+$/.test(apiKey)) throw new Error("需要 Creem 测试密钥");
  const [products, customerCredits, moderation] = await Promise.all([
    probe(transport, apiKey, "/v1/products/search?page_size=1"),
    probe(transport, apiKey, "/v1/customer-credits/accounts?page_size=1"),
    probe(transport, apiKey, "/v1/moderation/prompt", true),
  ]);
  return { products, customerCredits, moderation };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  checkCreemAiSandbox(process.env.CREEM_API_KEY).then(report => {
    console.log(JSON.stringify(report, null, 2));
    if (Object.values(report).some(probe => probe.result !== "ok")) process.exitCode = 1;
  }).catch(() => {
    console.error("需要通过 CREEM_API_KEY 提供 Creem 测试密钥。");
    process.exitCode = 1;
  });
}
