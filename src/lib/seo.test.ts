import { afterEach, describe, expect, it, vi } from "vitest";
import { getLandingPage } from "./content";
import { metadataForPage, pageSchemas } from "./seo";

describe("SEO helpers", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("creates canonical and language alternates for localized pages", () => {
    const page = getLandingPage("ai-makeup", "zh-CN");
    const metadata = metadataForPage(page, "zh-CN", "/ai-makeup");

    expect(metadata.alternates?.canonical).toBe("https://example.com/zh-CN/ai-makeup");
    expect(metadata.alternates?.languages).toMatchObject({
      en: "https://example.com/ai-makeup",
      "zh-CN": "https://example.com/zh-CN/ai-makeup",
      "x-default": "https://example.com/ai-makeup"
    });
  });

  it("emits software, faq, how-to, and breadcrumb schema", () => {
    vi.stubEnv("ENABLE_GENERATION", "1");
    vi.stubEnv("DISABLE_GENERATION", "0");
    const page = getLandingPage("ai-makeup", "en");
    const schemas = pageSchemas(page, "en", "/ai-makeup");

    expect(schemas.map((schema) => schema["@type"])).toEqual([
      "WebApplication",
      "FAQPage",
      "HowTo",
      "BreadcrumbList"
    ]);
    expect(schemas[0]).not.toHaveProperty("offers");
    expect(schemas[0]).not.toHaveProperty("isAccessibleForFree");
  });
  it.each(["en", "zh-CN"] as const)("%s 关闭生成时仅描述免费预览，不推荐付费生成步骤", locale => {
    vi.stubEnv("ENABLE_GENERATION", "0");
    const page = getLandingPage("ai-makeup", locale);
    const schemas = pageSchemas(page, locale, "/ai-makeup");
    expect(schemas.map(schema => schema["@type"])).not.toContain("HowTo");
    expect(schemas[0]).not.toHaveProperty("offers");
    expect(schemas[0].featureList?.join(" ")).toMatch(/本机|on-device/i);
  });
});
