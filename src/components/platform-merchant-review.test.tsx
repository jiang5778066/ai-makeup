import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { siteUrl } from "@/lib/brand";
import { ageProgressionPath } from "@/lib/platform-image-edit-data";
import { localizePath } from "@/lib/i18n";
import { PlatformRoutePage, platformRouteMetadata } from "./platform-route-page";

for (const locale of ["en", "zh-CN"] as const) {
  describe(`商户审核前的公开入口 ${locale}`, () => {
    it("旧年龄变化链接展示停用说明且不进入站点地图", () => {
      const html = renderToStaticMarkup(<PlatformRoutePage path={ageProgressionPath} locale={locale} searchParams={{ age: "0" }} />);
      expect(html).toContain(locale === "en" ? "This tool is unavailable" : "此工具已停用");
      expect(html).not.toContain('type="file"');
      expect(html).not.toContain('href="#generator"');
      expect(platformRouteMetadata(ageProgressionPath, locale).robots).toMatchObject({ index: false });
      expect(sitemap().map(entry => entry.url)).not.toContain(`${siteUrl}${localizePath(ageProgressionPath, locale)}`);
    });

    it.each([
      "/video-effects/ai-muscle-video",
      "/tools/ai-kissing-video-generator",
      "/video-effects/ai-french-kiss-video-generator",
      "/video-effects/ai-mermaid-video",
    ])("%s 使用虚构角色的文本工作流", path => {
      const html = renderToStaticMarkup(<PlatformRoutePage path={path} locale={locale} />);
      expect(html).toContain(`${localizePath("/ai-video-generator", locale)}?mode=text-to-video`);
      expect(html).toMatch(locale === "en" ? /fictional/i : /虚构/);
      expect(html).not.toContain("?mode=image-to-video");
    });
  });
}
