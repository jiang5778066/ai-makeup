import type { Locale } from "@/lib/i18n";
import type { VideoModelPath } from "@/lib/platform-generator-data";
import { videoModelContent } from "@/lib/platform-video-model-content-data";
import { additionalVideoModelContent } from "@/lib/platform-video-model-additional-content-data";
import { videoModelPages } from "@/lib/platform-video-model-data";
import { isAdditionalVideoModelPath } from "@/lib/platform-video-model-parameters";
import { PlatformVideoModelPage } from "./platform-video-model-page";

// 固定正文在服务端按当前页和语言选取，避免把全部页面资料打进客户端 JavaScript。
export function PlatformVideoModelRoute({ path, locale, initialQuery = "" }: { path: VideoModelPath; locale: Locale; initialQuery?: string }) {
  const additional = isAdditionalVideoModelPath(path);
  const { catalogId, defaultModel, title, faqBehavior, faq } = videoModelPages[path];
  const sections = additional
    ? additionalVideoModelContent[path][locale]
    : videoModelContent[path][locale];
  return <PlatformVideoModelPage
    path={path}
    locale={locale}
    initialQuery={initialQuery}
    page={{ catalogId, defaultModel, title, faqBehavior, faq }}
    additional={additional}
    sections={sections}
  />;
}
