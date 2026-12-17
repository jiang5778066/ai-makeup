import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { siteUrl } from "@/lib/brand";
import { browSamplePath } from "@/lib/brow-preview";
import { localizePath, type Locale } from "@/lib/i18n";
import { MAKEUP_PRESETS, PART_NAMES } from "@/lib/makeup";
import { guideLayers, makeupGuides, makeupToolSlugs, type MakeupGuide } from "@/lib/makeup-guides";
import { localizedAlternates } from "@/lib/seo";
import { SiteShell } from "./site-shell";
import { VirtualTryOn } from "./virtual-try-on";
import styles from "./makeup-guide-page.module.css";

export function makeupGuideMetadata(guide: MakeupGuide, locale: Locale): Metadata {
  const { title, description } = guide[locale];
  const alternates = localizedAlternates(guide.path, locale);
  const images = [`${siteUrl}${guide.photo}`];
  return {
    title, description, alternates,
    openGraph: {
      type: "article", siteName: "FrameKoi", title, description, images,
      url: alternates.canonical, locale: locale === "zh-CN" ? "zh_CN" : "en_US"
    },
    twitter: { card: "summary_large_image", title, description, images }
  };
}

export function MakeupGuideLinks({ locale, current }: { locale: Locale; current?: string }) {
  const zh = locale === "zh-CN";
  return (
    <section className={`container section ${styles.related}`}>
      <h2>{zh ? "跟着教程试妆" : "Makeup tutorials with virtual try-on"}</h2>
      <div className={styles.gallery}>
        {makeupGuides.filter(guide => guide.path !== current).map(guide => (
          <Link key={guide.path} href={localizePath(guide.path, locale)}>
            <Image src={guide.photo} alt="" width={384} height={576} sizes="(max-width: 650px) 45vw, 250px" />
            <span>{guide[locale].name} <span aria-hidden="true">↗</span></span>
          </Link>
        ))}
      </div>
      <p>{zh ? "AI 生成的妆容参考图，实际试妆效果因照片而异。" : "AI-generated style references. The live preview will vary with your photo."}</p>
    </section>
  );
}

export function MakeupGuidePage({ guide, locale }: { guide: MakeupGuide; locale: Locale }) {
  const zh = locale === "zh-CN";
  const copy = guide[locale];
  const url = siteUrl + localizePath(guide.path, locale);
  const parent = localizePath("/virtual-makeup-try-on", locale);
  const parentLabel = zh ? "在线试妆" : "Virtual makeup try-on";
  const layers = guideLayers(guide);
  const schemas = [
    {
      "@context": "https://schema.org", "@type": "HowTo", url, inLanguage: locale,
      name: copy.name, description: copy.intro, image: siteUrl + guide.photo,
      step: copy.steps.map(([name, text], i) => ({
        "@type": "HowToStep", name, text, position: i + 1, url: `${url}#step-${i + 1}`
      }))
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: parentLabel, item: siteUrl + parent },
        { "@type": "ListItem", position: 2, name: copy.name, item: url }
      ]
    }
  ];
  return (
    <SiteShell locale={locale} currentPath={guide.path}>
      <main>
        <article className={styles.guide}>
          <header className={styles.lead}>
            <div>
              <Link className={styles.back} href={parent}>← {parentLabel}</Link>
              <h1>{copy.name}</h1>
              <p>{copy.intro}</p>
              <div className="hero-actions">
                <a className="button" href="#palette">{zh ? "试这组配色" : "Try this palette"}</a>
                <a className="ghost-button" href="#steps">{zh ? "看上妆步骤" : "See the steps"}</a>
              </div>
            </div>
            <figure>
              <Image src={guide.photo} width={384} height={576} priority sizes="(max-width: 700px) 80vw, 340px"
                alt={zh ? `${copy.name}妆效参考` : `${copy.name} inspiration`} />
              <figcaption>{zh ? "AI 生成的妆容示意图" : "AI-generated style illustration"}</figcaption>
            </figure>
          </header>
          <section id="steps" className={styles.steps}>
            <h2>{zh ? "上妆步骤" : "How to get the look"}</h2>
            <ol>
              {copy.steps.map(([name, text], i) => (
                <li key={name} id={`step-${i + 1}`}>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <aside>
              <h3>{copy.tip[0]}</h3>
              <p>{copy.tip[1]}</p>
            </aside>
          </section>
          <section id="palette" className={styles.palette}>
            <h2>{zh ? "在你的照片上试配色" : "Try the colors on your photo"}</h2>
            <p>{zh
              ? "已配好下方颜色和强度。选择照片或试用样图，逐层开关看区别。全部重置可恢复这组搭配。免费免登录，照片只在本机处理。"
              : "These colors and strengths are already set. Choose a photo or try the sample, then toggle one layer at a time. Reset all restores this palette. Preview for free on your device without signing in."}</p>
            <ul>
              {guide.recipe.map(([part, id, intensity]) => (
                <li key={part}>
                  <span style={{ backgroundColor: layers[part]?.color }} aria-hidden="true" />
                  <Link href={localizePath(`/${makeupToolSlugs[part]}`, locale)}>{PART_NAMES[part][locale]}</Link>
                  {MAKEUP_PRESETS[part].find(p => p.id === id)?.name[locale]} {intensity}%
                </li>
              ))}
            </ul>
            <VirtualTryOn key={guide.path} locale={locale} focusedPart={guide.recipe[0][0]} guidePreview={{ layers, samplePath: browSamplePath }} />
          </section>
        </article>
        <MakeupGuideLinks locale={locale} current={guide.path} />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas).replace(/</g, "\\u003c") }} />
    </SiteShell>
  );
}
