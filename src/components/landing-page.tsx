import { PlatformPricingLoginLink } from "./platform-pricing-login-link";
import { BadgeCheck, Camera, Check, Lock, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { LandingPage as LandingPageContent } from "@/lib/content";
import { getStyleLibrary, isMakeupPreviewLanding, pricingPlans } from "@/lib/content";
import { isGenerationEnabled } from "@/lib/launch-flags";
import { planIdForCheckout } from "@/lib/checkout-plans";
import type { Locale } from "@/lib/i18n";
import { localizePath } from "@/lib/i18n";
import { MAKEUP_PARTS, PART_NAMES } from "@/lib/makeup";
import { makeupToolSlugs } from "@/lib/makeup-guides";
import { CheckoutButtons } from "./checkout-buttons";
import { MakeupTool } from "./makeup-tool";
import { SiteShell } from "./site-shell";
import comparison from "./makeup-comparison.module.css";
import { MakeupGuideLinks } from "./makeup-guide-page";
import { VirtualTryOn } from "./virtual-try-on";

export function LandingPage({
  locale,
  currentPath,
  page
}: Readonly<{
  locale: Locale;
  currentPath: string;
  page: LandingPageContent;
}>) {
  const styles = getStyleLibrary(locale);
  const generationEnabled = isGenerationEnabled();
  const isChinese = locale === "zh-CN";
  const focusedVirtualPart = MAKEUP_PARTS.find(part => makeupToolSlugs[part] === page.slug);
  const showVirtualTryOn = page.slug === "virtual-makeup-try-on" || Boolean(focusedVirtualPart);
  const isMakeupPreview = isMakeupPreviewLanding(page.slug);
  const isFoundationPreview = page.slug === "ai-foundation-makeup";
  const heroTitle = page.h1.replaceAll("-", "‑");
  const secondaryHref = page.technique ? "#technique"
    : isFoundationPreview ? localizePath("/virtual-makeup-try-on", locale)
    : isMakeupPreview ? "#makeup-parts" : localizePath("/pricing", locale);

  if (page.slug === "ai-makeup") {
    return (
      <SiteShell locale={locale} currentPath={currentPath}>
        <main className="makeup-reference">
          <section className="container makeup-intro">
            <div className="makeup-hero">
              <div className="makeup-hero-copy">
                <span className="makeup-beta-badge">AI Makeup · {isChinese ? "Beta 开发中" : "Beta in development"}</span>
                <h1><span className="makeup-title-accent">{isChinese ? "AI 虚拟妆容" : "AI Makeup"}</span><br />{isChinese ? "在线生成器" : "Generator"}</h1>
                <p className="lead">{generationEnabled
                  ? (isChinese ? "上传自拍并选择风格。登录后每次生成使用 1 积分。" : "Choose a style and upload a selfie. Each generation costs 1 credit after sign-in.")
                  : (isChinese ? "浏览妆容示例，或在本机实时试用口红、腮红和眼妆。" : "Browse makeup styles or try lipstick, blush and eye makeup live on this device.")}</p>
              </div>
              <div className="makeup-hero-comparison" aria-label={isChinese ? "AI 虚拟人物妆前妆后示意，非真实产品效果" : "AI-generated before and after illustration, not actual product results"}>
                <Image src="/images/makeup-demo/hero-pair.webp" alt={isChinese ? "同一 AI 虚拟人物的素颜与柔和晚妆示意" : "AI-generated portrait illustrating bare skin and soft evening makeup"} fill sizes="(max-width: 800px) 100vw, 50vw" priority />
                <div className="makeup-example-halves"><span>{isChinese ? "妆前" : "Before"}</span><span>{isChinese ? "妆后" : "After"}</span></div>
                <p>{isChinese ? "AI 虚拟人物 · 妆容示意，非真实产品效果" : "AI-generated · Style illustration, not actual product results"}</p>
              </div>
            </div>
            <MakeupTool generationEnabled={generationEnabled} locale={locale} styles={styles} cta={isChinese ? "生成妆容" : "Generate makeup"} />
          </section>
          <MakeupGuideLinks locale={locale} />
          <FaqSection page={page} locale={locale} />
        </main>
      </SiteShell>
    );
  }

  return (
    <SiteShell locale={locale} currentPath={currentPath}>
      <main>
        <section className={page.technique ? `container hero ${comparison.hero}` : "container hero"}>
          <div className="hero-copy">
            <span className="eyebrow">
              <Sparkles size={15} aria-hidden="true" /> {page.eyebrow}
            </span>
            <h1><span className="gradient-title">{heroTitle}</span></h1>
            <p className="lead">{page.description}</p>
            <div className="hero-actions">
              <a className="button" href="#try">{page.primaryCta}</a>
              <Link className="ghost-button" href={secondaryHref}>{page.secondaryCta}</Link>
            </div>
            <div className="trust-row" aria-label={isChinese ? "产品说明" : "Product facts"}>
              {isMakeupPreview
                ? <div className="trust-pill"><strong>{isChinese ? "免费" : "Free"}</strong><span>{isChinese ? "不用登录" : "No account needed"}</span></div>
                : <div className="trust-pill"><strong>3</strong><span>{isChinese ? "注册免费生成" : "free signup results"}</span></div>}
              <div className="trust-pill"><strong>{isFoundationPreview ? 4 : 9}</strong><span>{isFoundationPreview
                ? (isChinese ? "粉底妆效预设" : "foundation presets")
                : (isChinese ? "实时局部妆效" : "live makeup effects")}</span></div>
              <div className="trust-pill"><strong>{isChinese ? "本地" : "Local"}</strong><span>{isChinese ? "预览不上云" : "private preview"}</span></div>
            </div>
          </div>
          {page.technique ? (
            <div className={comparison.examples}>
              {page.technique.comparisons.map(([file, label]) => (
                <figure key={file}>
                  <Image src={`/images/makeup-comparisons/${file}.webp`} alt={isChinese ? `${page.title}，${label}预览` : `${page.title} with ${label}`}
                    width={340} height={page.slug === "ai-blush-makeup" ? 212 : 118} unoptimized priority />
                  <figcaption>{label}</figcaption>
                </figure>
              ))}
              <p>{isChinese ? "同一张虚拟人物样图，使用本页工具预览，强度均为 60%。" : "Same synthetic portrait, both previews rendered with this tool at 60% intensity."}</p>
            </div>
          ) : (
          <div className="preview-frame" aria-label={isChinese ? "妆容前后对比示意" : isMakeupPreview ? "Illustrative before and after makeup comparison" : "Before and after makeup proof"}>
            <div className="hero-portrait before">
              <Image src="/images/makeup-hero-portrait.jpg" alt={isChinese ? "试妆前的人像" : "Portrait before virtual makeup"} fill priority sizes="(max-width: 760px) 44vw, 24vw" />
              <span>{isChinese ? "试妆前" : "Before"}</span>
            </div>
            <div className="hero-portrait after">
              <Image src="/images/makeup-hero-portrait.jpg" alt={isMakeupPreview ? (isChinese ? "妆效示意人像" : "Portrait with an illustrative makeup overlay") : (isChinese ? "试妆后的效果" : "Portrait after virtual makeup")} fill priority sizes="(max-width: 760px) 44vw, 24vw" />
              <span>{isMakeupPreview ? (isChinese ? "妆效示意" : "Illustration") : (isChinese ? "试妆后" : "After")}</span>
            </div>
            <div className="preview-divider" aria-hidden="true"><span>↔</span></div>
          </div>
          )}
        </section>

        <section className="container section">
          <div className="section-header">
            <div>
              <span className="eyebrow"><Camera size={15} aria-hidden="true" /> {isChinese ? "在线美妆台" : "Online beauty counter"}</span>
              <h2>{isFoundationPreview ? (isChinese ? "在同一张照片上试四种预设" : "Try four presets on the same photo")
                : isMakeupPreview ? (isChinese ? "选照片或打开摄像头，实时试妆" : "Choose a photo or use your camera to try makeup live")
                : showVirtualTryOn ? (isChinese ? "上传或打开摄像头，实时组合九种妆效" : "Upload or open the camera. Build nine effects live.")
                : (isChinese ? "浏览妆容风格" : "Explore makeup styles")}</h2>
            </div>
            <p>{isMakeupPreview
              ? (isChinese ? "实时预览在你的设备上完成。高清生成开放时，需登录并同意后才会上传原图和预览图；使用摄像头时，原图指未加妆的画面。"
                : "Live preview runs on your device. If HD generation is available and you choose it, sign in and agree to upload both the original and the preview image. With the camera, the original is a frame without makeup.")
              : (isChinese ? "本机实时预览免费。全脸生成和高清导出开放时，每次使用 1 积分。"
                : "Live preview is free on this device. Full-face generation and HD export cost 1 credit each when available.")}</p>
          </div>
          {showVirtualTryOn ? (
            <VirtualTryOn generationEnabled={generationEnabled} locale={locale} focusedPart={focusedVirtualPart} />
          ) : (
            <div className="grid generator-layout">
              <MakeupTool generationEnabled={generationEnabled} locale={locale} styles={styles} cta={page.primaryCta} />
              <div className="grid">
                {page.sections.map((section) => (
                  <article className="panel" key={section}>
                    <Check className="panel-check" size={18} aria-hidden="true" />
                    <h3>{section}</h3>
                    <p>{isChinese ? "试妆时选择光线均匀、五官清晰的单人正脸照，妆效会更贴合。" : "For a closer fit, use an evenly lit photo of one person facing the camera."}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>

        {page.technique && (
          <section className="container section" id="technique" style={{ scrollMarginTop: 72 }}>
            <div className="section-header">
              <h2>{page.technique.title}</h2>
              <p>{page.technique.intro}</p>
            </div>
            <div className={page.technique.tips.length === 4 ? "grid four" : "grid three"}>
              {page.technique.tips.map(([title, detail]) => (
                <article className="panel" key={title}>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {!isMakeupPreview && <section className="container section">
          <div className="section-header">
            <div>
              <span className="eyebrow"><BadgeCheck size={15} aria-hidden="true" /> {isChinese ? "全脸风格" : "Full-face styles"}</span>
              <h2>{isChinese ? "探索十二种完整妆容" : "Explore twelve complete looks"}</h2>
            </div>
            <p>{isChinese ? "这些风格可作为搭配参考。本机试妆预览不会自动保存到作品库。" : "Use these looks as inspiration. Local previews are not automatically saved to My Creations."}</p>
          </div>
          <div className="grid four">
            {styles.map((style) => (
              <article className="panel style-card" key={style.id}>
                <span className="eyebrow">{style.mood}</span>
                <h3>{style.name}</h3>
                <p>{style.description}</p>
              </article>
            ))}
          </div>
        </section>}

        <section className="container section" id={isMakeupPreview ? "makeup-parts" : undefined}>
          <div className="section-header">
            <div>
              <span className="eyebrow"><ShieldCheck size={15} aria-hidden="true" /> {isChinese ? "九个实时工具" : "Nine live tools"}</span>
              <h2>{isChinese ? "从口红到高光，逐层搭配" : "Layer every detail, lipstick to highlight"}</h2>
            </div>
            <p>{isChinese ? "每个工具有独立入口、四种预设与强度控制，也可以在统一试妆台组合使用。" : "Each tool has a dedicated entry, four presets and intensity control, while the shared counter lets you combine them."}</p>
          </div>
          <div className="parts-grid">
            {MAKEUP_PARTS.map(part => {
              const slug = makeupToolSlugs[part];
              const label = isMakeupPreview && slug === "ai-eyebrow" ? (isChinese ? "试眉色" : "Try brow colors")
                : isMakeupPreview && slug === "ai-foundation-makeup" ? (isChinese ? "比较粉底妆效" : "Compare foundation looks")
                : PART_NAMES[part][locale];
              const href = isMakeupPreview && slug === page.slug ? "#try" : localizePath(`/${slug}`, locale);
              return <Link className="part-button" key={slug} href={href}>{label}</Link>;
            })}
          </div>
        </section>

        {isMakeupPreview && <MakeupGuideLinks locale={locale} />}
        {!isMakeupPreview && generationEnabled && <PricingSection locale={locale} />}
        <FaqSection page={page} locale={locale} />
      </main>
    </SiteShell>
  );
}

export function PricingSection({ locale }: Readonly<{ locale: Locale }>) {
  const isChinese = locale === "zh-CN";
  return (
    <section className="pricing-section" id="pricing">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow"><Lock size={15} aria-hidden="true" /> {isChinese ? "简单价格" : "Simple pricing"}</span>
            <h2>{isChinese ? "注册赠送 3 积分，按需购买积分包" : "3 signup credits, then top up as needed"}</h2>
          </div>
          <p>{isChinese ? "注册积分仅发放一次；当前美妆生成每次消耗 1 积分。一次性购买，无订阅。" : "Signup credits are granted once. Each makeup generation currently uses 1 credit. One-time purchase, no subscription."}</p>
        </div>
        <div className="pricing-grid">
          {pricingPlans.map((plan) => {
            const checkoutPlanId = planIdForCheckout(plan.id);
            return (
              <article className={plan.highlight ? "pricing-card highlight" : "pricing-card"} key={plan.id}>
                <span className="eyebrow">{plan.id === "free" ? (isChinese ? "新账户" : "New account") : (isChinese ? "一次性额度包" : "One-time pack")}</span>
                <div className="price">{plan.monthly}</div>
                <p>{isChinese ? (plan.id === "free" ? "一次性注册赠送 3 积分" : "100 积分") : plan.credits}</p>
                <ul>
                  <li><Check size={15} aria-hidden="true" /> {isChinese ? "美妆生成每次 1 积分" : "1 credit per makeup generation"}</li>
                  <li><Check size={15} aria-hidden="true" /> {isChinese ? "积分不等于生成次数" : "Credits are not generation counts"}</li>
                  <li><Check size={15} aria-hidden="true" /> {isChinese ? "明确失败退回本次积分一次" : "Explicit failures return credits once"}</li>
                </ul>
                {checkoutPlanId ? (
                  <CheckoutButtons planId={checkoutPlanId} cta={isChinese ? "购买 100 积分" : "Buy 100 credits"} locale={locale} />
                ) : (
                  <PlatformPricingLoginLink nextPath={locale === "zh-CN" ? "/zh-CN/pricing" : "/pricing"} className="ghost-button" style={{ marginTop: 16, width: "100%" }}>{isChinese ? "免费注册" : "Sign up free"}</PlatformPricingLoginLink>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FaqSection({ page, locale }: Readonly<{ page: LandingPageContent; locale: Locale }>) {
  return (
    <section className="container section">
      <div className="section-header">
        <div><span className="eyebrow">FAQ</span><h2>{locale === "zh-CN" ? "使用前常见问题" : "Questions before you try a look"}</h2></div>
      </div>
      <div className="faq">
        {page.faqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
      </div>
    </section>
  );
}
