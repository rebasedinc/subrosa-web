import collections from "collections/browser";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { createContext, use, useMemo, type ComponentProps, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { DocsMenuLinks } from "@/components/site/chrome";
import { groupPageTree, sidebarComponents } from "@/components/site/docs-sidebar";
import { Mermaid } from "@/components/site/mermaid";
import { LogoLockup } from "@/components/site/logo";
import { cn } from "@/lib/utils";
import release from "../../../content/release.json";
import { getDoc } from "@/lib/doc-loader";
import type { SiteLocale } from "@/lib/locales";

type TranslationStatus = { pages: ReadonlySet<string>; stale: boolean; alternatePath?: string };
const Translation = createContext<TranslationStatus | null>(null);

/** The Markdown copy of the current English page, for the copy and "Open in" actions. */
const MarkdownCopy = createContext<string | undefined>(undefined);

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

const mdxComponents = { ...defaultMdxComponents, a: LocalizedLink, Mermaid };

/** Shows the `code` spans of a frontmatter description as code. */
function inlineCode(text: string | undefined): ReactNode {
  if (!text) return text;
  return text
    .split(/`([^`]+)`/)
    .map((part, index) => (index % 2 ? <code key={index}>{part}</code> : part));
}

const loaderOptions: Parameters<typeof collections.docs.createClientLoader>[0] = {
  component: DocArticle,
};

function DocArticle({
  default: Body,
  frontmatter,
  toc,
}: Parameters<NonNullable<typeof loaderOptions.component>>[0]) {
  const translation = use(Translation);
  const markdownUrl = use(MarkdownCopy);
  return (
    <DocsPage
      toc={toc}
      full={frontmatter.full}
      breadcrumb={{ enabled: false }}
      tableOfContent={{ style: "clerk" }}
      tableOfContentPopover={{ style: "clerk" }}
      className="max-w-none px-(--page-gutter) md:px-(--page-gutter) xl:px-(--page-gutter)"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <DocsTitle>{frontmatter.title}</DocsTitle>
        {markdownUrl && (
          <div className="flex shrink-0 items-center gap-2">
            <MarkdownCopyButton markdownUrl={markdownUrl} />
            <ViewOptionsPopover markdownUrl={markdownUrl} />
          </div>
        )}
      </div>
      <DocsDescription className="mb-3">{inlineCode(frontmatter.description)}</DocsDescription>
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
  const { tree: pageTree, path } = useFumadocsLoader(data);
  const tree = useMemo(() => groupPageTree(pageTree, locale), [pageTree, locale]);
  const article = clients[locale].useContent(path);
  const isChinese = locale === "zh";
  // The publish workflow writes the public release into release.json, so the version follows each release.
  const version = release.tag.replace(/^subrosa-v/, "");
  return (
    <DocsLayout
      tree={tree}
      nav={{
        url: isChinese ? "/zh/docs" : "/docs",
        // On narrow screens the docs bar replaces the site header, so its title is the logo and goes home.
        title: ({ className, ...props }) => (
          <>
            <Link
              to={isChinese ? "/zh" : "/"}
              aria-label={isChinese ? "Subrosa 首页" : "Subrosa home"}
              className="inline-flex min-h-11 items-center md:hidden"
            >
              <LogoLockup alt="" className="h-6" />
            </Link>
            <a {...props} className={cn(className, "flex-col items-start gap-0 max-md:hidden")}>
              <span className="text-sm font-medium text-fd-foreground">
                {version
                  ? `${isChinese ? "版本" : "Version"} ${version}`
                  : isChinese
                    ? "预发布"
                    : "Pre-release"}
              </span>
              <span className="text-xs font-normal text-fd-muted-foreground">
                {isChinese ? "测试版文档" : "Beta documentation"}
              </span>
            </a>
          </>
        ),
      }}
      sidebar={{ footer: <DocsMenuLinks locale={locale} />, components: sidebarComponents }}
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
        <MarkdownCopy value={data.markdownPath}>{article}</MarkdownCopy>
      </Translation>
    </DocsLayout>
  );
}
