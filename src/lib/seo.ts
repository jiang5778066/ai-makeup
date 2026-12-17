import { isGenerationEnabled } from "./launch-flags";
import type { Metadata } from "next";
import type { LandingPage } from "./content";
import { isMakeupPreviewLanding } from "./content";
import type { Locale } from "./i18n";
import { alternateLanguagesForPath, localizePath } from "./i18n";

import { brandShareImage, siteUrl } from "@/lib/brand";

export function localizedAlternates(path: string, locale: Locale) {
  const alternates = alternateLanguagesForPath(path);
  const absoluteAlternates = Object.fromEntries(
    Object.entries(alternates).map(([key, value]) => [key, `${siteUrl}${value}`])
  );
  absoluteAlternates["x-default"] = `${siteUrl}${localizePath(path, "en")}`;

  return { canonical: `${siteUrl}${localizePath(path, locale)}`, languages: absoluteAlternates };
}

export function metadataForPage(page: LandingPage, locale: Locale, path: string): Metadata {
  return {
    title: page.seoTitle,
    description: page.seoDescription,
    keywords: page.keywords,
    alternates: localizedAlternates(path, locale),
    openGraph: {
      title: page.seoTitle,
      description: page.seoDescription,
      url: `${siteUrl}${localizePath(path, locale)}`,
      siteName: "FrameKoi",
      images: [brandShareImage],
      locale: locale === "zh-CN" ? "zh_CN" : "en_US",
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      images: [brandShareImage.url],
      title: page.seoTitle,
      description: page.seoDescription
    }
  };
}

export function pageSchemas(page: LandingPage, locale: Locale, path: string) {
  const generationEnabled = isGenerationEnabled();
  const url = `${siteUrl}${localizePath(path, locale)}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: page.title,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      browserRequirements: "Requires JavaScript and a modern browser",
      featureList: generationEnabled || isMakeupPreviewLanding(page.slug) ? page.sections : (locale === "zh-CN" ? ["本机实时试妆", "妆容风格参考"] : ["On-device makeup preview", "Makeup style references"]),
      url
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer
        }
      }))
    },
    ...(generationEnabled && !isMakeupPreviewLanding(page.slug) ? [{
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: page.h1,
      step: [
        { "@type": "HowToStep", name: locale === "zh-CN" ? "上传自拍" : "Upload a selfie" },
        { "@type": "HowToStep", name: locale === "zh-CN" ? "选择妆容风格" : "Choose a makeup style" },
        { "@type": "HowToStep", name: locale === "zh-CN" ? "生成并下载结果" : "Generate and download the result" }
      ]
    }] : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "FrameKoi",
          item: `${siteUrl}${localizePath("/", locale)}`
        },
        {
          "@type": "ListItem",
          position: 2,
          name: page.title,
          item: url
        }
      ]
    }
  ];
}
