import collections from "collections/browser";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { createContext, use, type ComponentProps } from "react";
import { getDoc } from "@/lib/doc-loader";
import type { SiteLocale } from "@/lib/locales";

type TranslationStatus = { pages: ReadonlySet<string>; stale: boolean; alternatePath?: string };
const Translation = createContext<TranslationStatus | null>(null);

function LocalizedLink({ href, children, ...props }: ComponentProps<"a">) {
  const pages = use(Translation)?.pages;
  if (!pages || !href || !/^\/docs(?:[/?#]|$)/.test(href)) {
    return (
      <defaultMdxComponents.a href={href} {...props}>
        {children}
      </defaultMdxComponents.a>
    );
  }

  const [path] = href.split(/[?#]/, 1);
  if (pages.has(`/zh${path.replace(/\/$/, "")}`)) {
    return (
      <defaultMdxComponents.a href={`/zh${href}`} {...props}>
        {children}
      </defaultMdxComponents.a>
    );
  }
  return (
    <defaultMdxComponents.a href={href} hrefLang="en" {...props}>
      {children} <span className="text-xs font-normal text-muted-foreground">（英文）</span>
    </defaultMdxComponents.a>
  );
}

const mdxComponents = { ...defaultMdxComponents, a: LocalizedLink };

const loaderOptions: Parameters<typeof collections.docs.createClientLoader>[0] = {
  component: DocArticle,
};

function DocArticle({
  default: Body,
  frontmatter,
  toc,
}: Parameters<NonNullable<typeof loaderOptions.component>>[0]) {
  const translation = use(Translation);
  return (
    <DocsPage
      toc={toc}
      full={frontmatter.full}
      className="max-w-none px-(--page-gutter) md:px-(--page-gutter) xl:px-(--page-gutter)"
    >
      <DocsTitle>{frontmatter.title}</DocsTitle>
      <DocsDescription className="mb-3">{frontmatter.description}</DocsDescription>
      <DocsBody>
        {translation?.stale && (
          <p
            role="status"
            className="rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground"
          >
            此页的中文译文正在更新。
            {translation.alternatePath && (
              <a href={translation.alternatePath} hrefLang="en">
                查看最新英文版
              </a>
            )}
          </p>
        )}
        <Body components={mdxComponents} />
      </DocsBody>
    </DocsPage>
  );
}

const english = collections.docs.createClientLoader(loaderOptions);
const chinese = collections.docsZh.createClientLoader(loaderOptions);
const clients = { en: english, zh: chinese };

export async function loadDocumentation(locale: SiteLocale, splat: string | undefined) {
  const data = await getDoc({ data: { locale, slugs: splat ? splat.split("/") : [] } });
  await clients[locale].preload(data.path);
  return data;
}

export function Documentation({
  data,
  locale,
}: {
  data: Awaited<ReturnType<typeof getDoc>>;
  locale: SiteLocale;
}) {
  const { tree, path } = useFumadocsLoader(data);
  const article = clients[locale].useContent(path);
  const isChinese = locale === "zh";
  return (
    <DocsLayout
      tree={tree}
      nav={{
        title: isChinese ? "Subrosa / 文档" : "Subrosa / Docs",
        url: isChinese ? "/zh/docs" : "/docs",
      }}
      themeSwitch={{ enabled: false }}
    >
      <Translation
        value={
          isChinese
            ? {
                pages: new Set(data.translatedPaths),
                stale: data.stale,
                alternatePath: data.alternatePath,
              }
            : null
        }
      >
        {article}
      </Translation>
    </DocsLayout>
  );
}
