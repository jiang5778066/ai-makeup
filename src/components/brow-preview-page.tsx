import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { localizePath } from "@/lib/i18n";
import { browPreviewCopy, browSamplePath } from "@/lib/brow-preview";
import { SiteShell } from "./site-shell";
import { BrowPreviewStudio } from "./brow-preview-studio";
import styles from "./brow-preview-page.module.css";

const examples = [browSamplePath, "/images/eyebrow/soft-30.webp", "/images/eyebrow/soft-85.webp"];

export function BrowPreviewPage({ locale, path }: Readonly<{ locale: Locale; path: string }>) {
  const copy = browPreviewCopy(locale);
  return (
    <SiteShell locale={locale} currentPath={path}>
      <main className={`container ${styles.page}`}>
        <header className={styles.intro}>
          <h1>{copy.heading}</h1>
          <p>{copy.description}</p>
          <a className="button" href="#try">{copy.cta}</a>
        </header>
        <section aria-label={copy.comparison}>
          <div className={styles.examples}>
            {examples.map((src, index) => (
              <figure key={src}>
                <Image src={src} width={480} height={640} sizes="(max-width: 650px) 31vw, 210px" alt={copy.frames[index]} />
                <figcaption>{copy.frames[index]}</figcaption>
              </figure>
            ))}
          </div>
          <p className={styles.caption}>{copy.caption}</p>
        </section>
        <BrowPreviewStudio locale={locale} />
        <section className={styles.help}>
          <h2>{copy.instructions}</h2>
          <p>{copy.steps}</p>
          {copy.questions.map(([question, answer]) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
          <Link className="ghost-button" href={localizePath("/virtual-makeup-try-on", locale)}>
            {locale === "zh-CN" ? "打开完整试妆台" : "Open full makeup try-on"}
          </Link>
        </section>
      </main>
    </SiteShell>
  );
}
