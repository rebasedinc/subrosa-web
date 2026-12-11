import { notFound, redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import translations from "../../content/translation-manifest.json";
import { chineseSource, source } from "@/lib/source";
import type { SiteLocale } from "@/lib/locales";

export const getDoc = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .validator((data: { locale: SiteLocale; slugs: string[] }) => data)
  .handler(async ({ data: { locale, slugs } }) => {
    const localized = locale === "zh" ? chineseSource : source;
    const other = locale === "zh" ? source : chineseSource;
    const page = localized.getPage(slugs);
    const alternate = other.getPage(slugs);

    if (!page) {
      if (locale === "zh" && alternate) throw redirect({ href: alternate.url });
      throw notFound();
    }

    return {
      path: page.path,
      url: page.url,
      markdownPath: locale === "en" ? `/docs-text/${slugs.join("/") || "index"}.md` : undefined,
      title: page.data.title,
      description: page.data.description,
      alternatePath: alternate?.url,
      stale: locale === "zh" && translations.stale.some((path: string) => path === page.path),
      translatedPaths: locale === "zh" ? chineseSource.getPages().map((entry) => entry.url) : [],
      tree: await localized.serializePageTree(localized.getPageTree()),
    };
  });
