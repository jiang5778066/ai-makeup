import { ArrowUpRight, ShieldCheck, Sparkles } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { homepageCapabilities, homepageModels, landingVideoTools, heroPoster, heroVideo, creatorExamples, generatorImages } from "@/lib/platform-homepage-data";
import { HomepageCarousel } from "./platform-homepage-carousel";
import { HomepagePreview, HomepageCta, HomepageModelCard, HomepageToolCard } from "./platform-homepage-cards";
import { HomepageEffects, HomepageFaq, HomepageScenes } from "./platform-homepage-interactions";
import { HomepageVideo, HomepageImageSequence } from "./platform-homepage-media";
import { PlatformLink } from "./platform-link";
import { publicPlatformEntry } from "@/lib/platform-navigation";
import { brand } from "@/lib/brand";
import { FrameKoiMark } from "./platform-brand";
import { SiteShell } from "./site-shell";

export function PlatformLandingPage({ locale, currentPath }: { locale: Locale; currentPath: string }) {
  const zh = locale === "zh-CN";
  return <SiteShell locale={locale} currentPath={currentPath} variant="marketing"><main className="platform-homepage platform-landing-page">
    <section className="platform-landing-hero"><HomepageVideo hero poster={heroPoster} src={heroVideo} locale={locale} /><div className="platform-home-container platform-landing-hero-copy"><span className="platform-home-brand-line">FrameKoi · AI image &amp; video creation</span><h1><span className="platform-home-hero-first">{zh ? <>你的<em>灵感</em>。</> : <>Your <em>ideas</em>.</>}<svg aria-hidden="true" viewBox="0 0 600 34" fill="none" preserveAspectRatio="none"><defs><linearGradient id="homepage-title-line" x1="0" x2="600" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#c4b5fd"/><stop offset=".55" stopColor="#9b72ff"/><stop offset="1" stopColor="#f9a8d4"/></linearGradient></defs><path d="M10 27C145 5 278 32 415 10C484 0 548 6 590 25" stroke="url(#homepage-title-line)" strokeWidth="6.5" strokeLinecap="round"/></svg></span><span className="platform-home-hero-second">{zh ? "眨眼成画。" : "A wink away."}</span></h1><p>{zh ? "有一张照片，或者刚想到一个画面？选择图片或视频工具，写下想法。面板会显示当前可用模式；登录后获取报价，确认积分再生成。" : "Start with a photo or a rough idea. Choose an image or video tool and write a prompt. Check the available modes, sign in for a quote, and confirm the credits before generating."}</p><div className="platform-home-cta-row"><HomepageCta id="video-generator" locale={locale} mediaIcon="video">{zh ? "浏览视频工具" : "Explore video tools"}</HomepageCta><HomepageCta id="image-generator" locale={locale} secondary mediaIcon="image" arrow={false}>{zh ? "浏览图片工具" : "Explore image tools"}</HomepageCta></div></div></section>
    <section className="platform-home-trust"><div className="platform-home-container"><h2>{zh ? "从一张照片，或一句描述开始。" : "A photo. A few words. A place to start."}</h2><p>{zh ? "先看参考图与提示词如何配合，再决定想做的画面。生成能力以工具面板显示为准。展示素材不是本站用户作品，也不代表生成效果。" : "Look at how reference images and prompts work together before planning your own. Each tool shows its available modes. Showcase media are references, not FrameKoi user results."}</p><div className="platform-home-trust-logos"><span>FrameKoi</span><span>{zh ? "参考示例" : "Reference examples"}</span><span>{zh ? "本地文件预览" : "Local file previews"}</span></div></div></section>
    <section className="platform-home-feature-cards"><div className="platform-home-container platform-home-two-cards"><HomepageFeatureCard locale={locale} kind="video" /><HomepageFeatureCard locale={locale} kind="image" /></div></section>
    <section className="platform-home-section">
      <div className="platform-home-container">
        <div className="platform-home-section-title centered">
          <h2>{zh ? "用自己的照片试妆" : "Try makeup on your own photo"}</h2>
          <p>{zh ? "在浏览器里预览妆效，或单独试一个眉色。不用注册。" : "Preview a makeup look in your browser or try a different brow color. No account needed."}</p>
        </div>
        <div className="platform-home-cta-row">
          <HomepageCta id="live-try-on" locale={locale} secondary>{zh ? "在线试妆" : "Try makeup online"}</HomepageCta>
          <HomepageCta id="ai-eyebrow" locale={locale} secondary>{zh ? "在线试眉色" : "Try brow colors online"}</HomepageCta>
        </div>
      </div>
    </section>
    <section className="platform-home-community"><div className="platform-home-container"><div className="platform-home-section-title"><div><Sparkles size={17}/><h2>{zh ? "找一个想尝试的画面" : "Find a direction for your next idea"}</h2></div><p>{zh ? "这些是参考素材，不是本站用户作品。可以从中观察构图、色彩与动作，再写自己的提示词。" : "These are reference images, not work made by FrameKoi users. Look at the framing, colours, and movement, then put your own idea into words."}</p></div><div className="platform-home-community-grid">{creatorExamples.map((item) => <figure key={item.image} tabIndex={0}><HomepagePreview src={item.image} locale={locale}/><figcaption>{item.caption[locale]}</figcaption></figure>)}</div><HomepageCta id="community" locale={locale} secondary>{zh ? "探索创作社区" : "Explore community"}</HomepageCta></div></section>
    <section className="platform-home-section platform-home-models"><div className="platform-home-container"><div className="platform-home-section-title centered"><div><ShieldCheck size={17}/><h2>{zh ? "探索 AI 模型" : "Explore AI models"}</h2></div><p>{zh ? "模型卡介绍公开资料，不表示对应模型已在本站开放。" : "Read about models and their public examples. A listing does not mean that model is available on FrameKoi."}</p></div><div className="platform-home-model-grid">{homepageModels.map(card => <HomepageModelCard key={card.id} card={card} locale={locale} />)}</div><div className="platform-home-cta-row"><HomepageCta id="video-models" locale={locale} secondary>{zh ? "查看视频模型" : "View video models"}</HomepageCta><HomepageCta id="image-models" locale={locale} secondary>{zh ? "查看图片模型" : "View image models"}</HomepageCta></div></div></section>
    <section className="platform-home-section platform-home-video-tools"><div className="platform-home-container"><h2>{zh ? "AI 视频工具" : "AI video tools"}</h2><p className="platform-home-lead">{zh ? "了解文生视频与照片转视频的不同用法。" : "Explore the difference between starting with a prompt and starting with a photo."}</p><HomepageCarousel title="" locale={locale} className="platform-home-tool-grid">{landingVideoTools.map(card => <HomepageToolCard key={card.id} card={card} locale={locale} detailed />)}</HomepageCarousel></div></section>
    <section className="platform-home-section platform-home-capabilities"><div className="platform-home-container"><div className="platform-home-section-title centered"><h2>{zh ? "先把画面想清楚" : "Plan the shot before you start"}</h2></div><div className="platform-home-capability-grid">{homepageCapabilities.map((item, i) => <article key={item.title.en}><div className="platform-home-capability-copy"><span>0{i + 1}</span><h3>{item.title[locale]}</h3><p>{item.description[locale]}</p></div><div className="platform-home-capability-media"><HomepagePreview src={item.image} locale={locale}/></div></article>)}</div></div></section>
    <HomepageEffects locale={locale} /><HomepageScenes locale={locale} /><HomepageFaq locale={locale} />
    <section className="platform-home-bottom-cta"><div className="platform-home-container"><FrameKoiMark className="platform-home-bottom-brand" size={48} /><h2>{brand.tagline[locale]}</h2><p>{zh ? "选一个工具，先了解输入要求。可用模式以面板为准，本地文件预览不会提交生成任务。" : "Pick a tool and see what it needs. Each tool shows its available modes; previewing a local file does not submit a generation task."}</p><HomepageCta id="video-generator" locale={locale} gradient>{zh ? "查看视频入口" : "Explore video tools"}</HomepageCta></div></section>
  </main></SiteShell>;
}

function HomepageFeatureCard({ locale, kind }: { locale: Locale; kind: "video" | "image" }) {
  const zh = locale === "zh-CN"; const video = kind === "video";
  const entry = publicPlatformEntry(video ? "video-generator" : "image-generator");
  if (!entry) return null;
  const title = video ? (zh ? "AI 视频生成器" : "AI video generator") : (zh ? "AI 图片生成器" : "AI image generator");
  return <div data-preview-card className="platform-home-feature-card"><PlatformLink className="platform-home-card-link" entry={entry} locale={locale}><span className="platform-home-sr-only">{title}</span></PlatformLink><div className="platform-home-feature-media">{video ? <HomepagePreview src={generatorImages[0]} locale={locale}/> : <HomepageImageSequence images={generatorImages.slice(1)} locale={locale}/>}</div><div><h3>{title}</h3><p>{video ? (zh ? "从文字或照片开始，规划主体动作与镜头运动。" : "Start with words or a photo. Plan what moves in the shot and how the camera follows.") : (zh ? "写下主体、构图和风格，再挑选需要的参考图片。" : "Describe the subject, framing, and style, then choose a reference image if you need one.")}</p><ArrowUpRight size={20}/></div></div>;
}
