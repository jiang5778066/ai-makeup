import sitemap from "@/app/sitemap";
import { MAKEUP_PRESETS, PART_NAMES } from "@/lib/makeup";
import { makeupGuides, makeupToolSlugs } from "@/lib/makeup-guides";
import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { getLandingPage } from "@/lib/content";
import { localizePath } from "@/lib/i18n";
import { LandingPage } from "./landing-page";
import { PlatformLandingPage } from "./platform-landing-page";
import { PlatformRoutePage, platformRouteMetadata } from "./platform-route-page";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => null }));
vi.mock("./site-shell", () => ({ SiteShell: ({ children }: { children: ReactNode }) => <>{children}</> }));
vi.mock("./brow-preview-studio", () => ({ BrowPreviewStudio: () => <div data-testid="brow-studio" /> }));

const locales = ["en", "zh-CN"] as const;

function renderLanding(slug: "virtual-makeup-try-on" | "ai-foundation-makeup", locale: (typeof locales)[number]) {
  const page = getLandingPage(slug, locale);
  return render(<LandingPage currentPath={`/${slug}`} locale={locale} page={page} />);
}

describe("三页试妆搜索意图", () => {
  it.each(locales)("%s 首页提供可抓取的整体试妆和试眉色入口", (locale) => {
    const html = document.createElement("div");
    html.innerHTML = renderToStaticMarkup(<PlatformLandingPage currentPath="/" locale={locale} />);
    const home = within(html);
    expect(home.getByRole("link", { name: locale === "en" ? "Try makeup online" : "在线试妆" })).toHaveAttribute("href", localizePath("/virtual-makeup-try-on", locale));
    expect(home.getByRole("link", { name: locale === "en" ? "Try brow colors online" : "在线试眉色" })).toHaveAttribute("href", localizePath("/ai-eyebrow", locale));
  });

  it.each(locales)("%s 整体试妆首屏免费免登录，HD 和收费不冒充本地预览", (locale) => {
    const en = locale === "en";
    renderLanding("virtual-makeup-try-on", locale);
    expect(screen.getByRole("heading", { level: 1, name: en ? "Virtual makeup try‑on in your browser" : "在浏览器里试妆" })).toBeVisible();
    expect(screen.getAllByText(en ? /without signing in/i : /不用登录/).length).toBeGreaterThan(0);
    expect(screen.getByText(en ? /upload both the original and the preview image/i : /会上传原图和预览图/)).toBeVisible();
    expect(screen.getByRole("link", { name: en ? "Compare foundation looks" : "比较粉底妆效" })).toHaveAttribute("href", localizePath("/ai-foundation-makeup", locale));
    expect(screen.getByRole("link", { name: en ? "Try brow colors" : "试眉色" })).toHaveAttribute("href", localizePath("/ai-eyebrow", locale));
    expect(screen.queryByRole("heading", { name: /3 signup credits|注册赠送 3 积分/i })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: en ? "Lipstick" : "口红", selected: true })).toBeVisible();
  });

  it.each(locales)("%s 试眉色仍用独立工作台并链接到整体试妆", (locale) => {
    const en = locale === "en";
    render(<PlatformRoutePage path="/ai-eyebrow" locale={locale} />);
    expect(screen.getByTestId("brow-studio")).toBeInTheDocument();
    expect(screen.getByText(en ? "Will it change my brow shape?" : "会改变我原来的眉形吗？")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: en ? "Open full makeup try-on" : "打开完整试妆台" })).toHaveAttribute("href", localizePath("/virtual-makeup-try-on", locale));
  });

  it.each(locales)("%s 粉底页写清真实妆效、色号边界和完整试妆入口", (locale) => {
    const en = locale === "en";
    renderLanding("ai-foundation-makeup", locale);
    expect(screen.getByRole("heading", { level: 1, name: en ? "Compare four foundation looks on your own photo" : "用自己的照片比较四种粉底妆效" })).toBeVisible();
    expect(screen.getAllByText(en ? /natural, radiant, satin, and soft matte/i : /自然、水光、缎光和柔雾/).length).toBeGreaterThan(0);
    expect(screen.getByText(en ? /a color overlay, not a match for real texture or product shades/i : /只叠加颜色，不模拟真实质地，也不匹配产品色号/)).toBeVisible();
    for (const name of en ? ["Natural", "Radiant", "Satin", "Soft matte"] : ["自然", "水光", "缎光", "柔雾"]) {
      expect(screen.getByRole("button", { name })).toBeVisible();
    }
    expect(screen.getByRole("link", { name: en ? "Open full makeup try-on" : "打开完整试妆台" })).toHaveAttribute("href", localizePath("/virtual-makeup-try-on", locale));
    expect(screen.getByRole("tab", { name: en ? "Foundation" : "粉底", selected: true })).toBeVisible();
    expect(screen.getByRole("link", { name: en ? "Compare foundation looks" : "比较粉底妆效" })).toHaveAttribute("href", "#try");
  });

  it.each(locales)("%s 保留三个规范网址和语言互链，两页 FAQ 与可见说明相同", (locale) => {
    for (const slug of ["ai-eyebrow", "virtual-makeup-try-on", "ai-foundation-makeup"] as const) {
      const metadata = platformRouteMetadata(`/${slug}`, locale);
      expect(metadata.alternates).toMatchObject({
        canonical: `https://example.com${localizePath(`/${slug}`, locale)}`,
        languages: { en: `https://example.com/${slug}`, "zh-CN": `https://example.com/zh-CN/${slug}`, "x-default": `https://example.com/${slug}` }
      });
      if (slug === "ai-eyebrow") {
        expect(metadata.title).toBe(locale === "en" ? "Eyebrow Filter: Try Brow Colors Online" : "在线试眉色｜用自己的照片预览");
        continue;
      }
      const expectedTitles = slug === "virtual-makeup-try-on"
        ? ["Free Virtual Makeup Try-On Online", "在线虚拟试妆｜用照片或摄像头免费预览"]
        : ["AI Foundation Makeup: Try Four Looks Online", "AI 粉底试妆｜在线比较四种妆效"];
      expect(metadata.title).toBe(expectedTitles[locale === "en" ? 0 : 1]);
      const { container, unmount } = render(<PlatformRoutePage path={`/${slug}`} locale={locale} />);
      const schema = JSON.parse(container.querySelector('script[type="application/ld+json"]')?.textContent ?? "null") as {
        "@type": string;
        mainEntity?: { name: string; acceptedAnswer: { text: string } }[];
      }[];
      expect(schema.map((item) => item["@type"])).not.toContain("HowTo");
      const faqSchema = schema.find((item) => item["@type"] === "FAQPage");
      const details = [...container.querySelectorAll(".faq details")];
      expect(details).toHaveLength(3);
      expect(faqSchema?.mainEntity?.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(
        details.map((d) => [d.querySelector("summary")?.textContent, d.querySelector("p")?.textContent])
      );
      unmount();
    }
  });
});

describe("局部试妆与教程", () => {
  it.each(locales)("%s 眼线、腮红和睫毛优先展示免费预览，指南和问答能在服务端读取", (locale) => {
    for (const slug of ["ai-eyeliner", "ai-blush-makeup", "ai-mascara"] as const) {
      const path = `/${slug}`;
      const page = getLandingPage(slug, locale);
      const html = document.createElement("div");
      html.innerHTML = renderToStaticMarkup(<PlatformRoutePage path={path} locale={locale} />);
      expect(html.querySelector("h1")?.textContent).toBe(page.h1);
      expect(html.querySelector('a[href="#technique"]')?.textContent).toBe(page.secondaryCta);
      expect(html.querySelector("#technique h2")?.textContent).toBe(page.technique?.title);
      expect(html.querySelectorAll("#technique article").length).toBeGreaterThanOrEqual(3);
      expect(html.querySelector(".parts-grid a[href='#try']")).not.toBeNull();
      expect(html.textContent).not.toMatch(/paid Beta|free signup results|View pricing|付费 Beta|注册免费生成|查看价格/);
      const schema = JSON.parse(html.querySelector('script[type="application/ld+json"]')!.textContent!);
      expect(schema[0].featureList).toEqual(page.sections);
      expect(schema[1].mainEntity.map((q: { name: string; acceptedAnswer: { text: string } }) => [q.name, q.acceptedAnswer.text]))
        .toEqual([...html.querySelectorAll("details")].map(d => [d.querySelector("summary")?.textContent, d.querySelector("p")?.textContent]));
      expect(platformRouteMetadata(path, locale).alternates?.canonical).toBe(`https://example.com${localizePath(path, locale)}`);
    }
  });

  it.each(locales)("%s 四篇教程具备真实入口、双语链接、可见步骤和可复现的配色", (locale) => {
    const root = document.createElement("div");
    root.innerHTML = renderToStaticMarkup(<PlatformRoutePage path="/virtual-makeup-try-on" locale={locale} />);
    const urls = sitemap();
    expect(makeupGuides).toHaveLength(4);
    for (const guide of makeupGuides) {
      const { path } = guide;
      const local = localizePath(path, locale);
      const canonical = `https://example.com${local}`;
      const languages = { en: `https://example.com${path}`, "zh-CN": `https://example.com/zh-CN${path}`, "x-default": `https://example.com${path}` };
      expect(root.querySelector(`a[href="${local}"]`)).not.toBeNull();
      expect(urls.filter(entry => entry.url === canonical)).toMatchObject([{ alternates: { languages } }]);
      const metadata = platformRouteMetadata(path, locale);
      expect(metadata).toMatchObject({ title: guide[locale].title, alternates: { canonical, languages } });
      const html = document.createElement("div");
      html.innerHTML = renderToStaticMarkup(<PlatformRoutePage path={path} locale={locale} />);
      expect(html.querySelectorAll("h1")).toHaveLength(1);
      expect(html.querySelector("h1")?.textContent).toBe(guide[locale].name);
      const [howTo, breadcrumb] = JSON.parse(html.querySelector('script[type="application/ld+json"]')!.textContent!);
      expect(howTo).toMatchObject({ "@type": "HowTo", url: canonical, inLanguage: locale });
      expect(breadcrumb.itemListElement[1].item).toBe(canonical);
      expect(howTo.step).toHaveLength(4);
      howTo.step.forEach((step: { url: string; name: string; text: string }) => {
        const node = html.querySelector(new URL(step.url).hash);
        expect(node?.querySelector("h3")?.textContent).toBe(step.name);
        expect(node?.querySelector("p")?.textContent).toBe(step.text);
      });
      expect(html.querySelectorAll('#palette li')).toHaveLength(guide.recipe.length);
      expect(html.querySelectorAll('a[href*="/makeup-guides/"]')).toHaveLength(3);
      const [first, id, strength] = guide.recipe[0];
      expect(html.querySelector('#try [role="tab"][aria-selected=true]')?.textContent).toBe(PART_NAMES[first][locale]);
      expect(html.querySelector('#try .swatch[aria-pressed=true]')?.textContent).toBe(MAKEUP_PRESETS[first].find(p => p.id === id)?.name[locale]);
      expect(html.querySelector('input[type="range"]')).toHaveAttribute("value", String(strength));
      for (const [part] of guide.recipe) {
        const href = localizePath(`/${makeupToolSlugs[part]}`, locale);
        expect(html.querySelector(`#palette a[href="${href}"]`)).not.toBeNull();
        expect(urls.some(entry => entry.url === `https://example.com${href}`)).toBe(true);
      }
    }
  });
});
