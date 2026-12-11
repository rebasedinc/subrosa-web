import { Check, Globe, Menu } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LogoLockup, LogoMark } from "@/components/site/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { languageTags, type SiteLocale } from "@/lib/locales";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const navLink =
  "inline-flex items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground aria-current:text-foreground aria-[current=page]:text-foreground";

const sections = [
  { slug: "", en: "Docs", zh: "文档" },
  { slug: "guides", en: "Guides", zh: "指南" },
  { slug: "benchmarks", en: "Benchmarks", zh: "性能基准" },
];

function SectionLinks({ locale, className }: { locale: SiteLocale; className: string }) {
  const docsRoute = locale === "zh" ? "/zh/docs/$" : "/docs/$";
  return sections.map(({ slug, ...labels }) => (
    <Link
      key={slug}
      to={docsRoute}
      params={{ _splat: slug }}
      activeOptions={{ exact: slug !== "benchmarks" }}
      reloadDocument
      className={className}
    >
      {labels[locale]}
    </Link>
  ));
}

const languageNames = { en: "English", zh: "简体中文" } as const;

function LanguageLinks({ locale }: { locale: SiteLocale }) {
  const next = locale === "zh" ? "en" : "zh";
  const { currentHref, alternateHref } = useRouterState({
    select: ({ location, matches }) => {
      const current = location.pathname.replace(/\/$/, "");
      const page: unknown = matches.at(-1)?.loaderData;
      const currentHref = location.href;
      const prefix = next === "zh" ? "/zh" : "";
      if (
        page &&
        typeof page === "object" &&
        "alternatePath" in page &&
        typeof page.alternatePath === "string"
      ) {
        return { currentHref, alternateHref: page.alternatePath };
      }
      if (current === "" || current === "/zh") return { currentHref, alternateHref: prefix || "/" };
      if (current === "/download" || current === "/zh/download")
        return { currentHref, alternateHref: `${prefix}/download` };
      if (current === "/why" || current === "/zh/why")
        return { currentHref, alternateHref: `${prefix}/why` };
      return { currentHref, alternateHref: `${prefix}/docs` };
    },
  });
  return (Object.keys(languageNames) as SiteLocale[]).map((language) => {
    const current = language === locale;
    return (
      <a
        key={language}
        href={current ? currentHref : alternateHref}
        lang={languageTags[language]}
        hrefLang={languageTags[language]}
        aria-current={current ? "true" : undefined}
        className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "justify-between")}
      >
        {languageNames[language]}
        {current && <Check data-icon="inline-end" aria-hidden />}
      </a>
    );
  });
}

function LanguageSwitcher({ locale }: { locale: SiteLocale }) {
  const chinese = locale === "zh";
  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon-lg" />}
        aria-label={chinese ? "选择语言" : "Choose language"}
      >
        <Globe aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="end" aria-label={chinese ? "语言" : "Language"} className="w-40 gap-1">
        <LanguageLinks locale={locale} />
      </PopoverContent>
    </Popover>
  );
}

function GitHubLink({ locale }: { locale: SiteLocale }) {
  return (
    <a
      href={site.repo}
      aria-label={locale === "zh" ? "Subrosa 的 GitHub 仓库" : "Subrosa on GitHub"}
      className={buttonVariants({ variant: "ghost", size: "icon-lg" })}
    >
      {/* GitHub's Mark from Primer Octicons. Lucide provides the UI icons. */}
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
        <path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656" />
      </svg>
    </a>
  );
}

function DownloadLink({ locale, className }: { locale: SiteLocale; className: string }) {
  const chinese = locale === "zh";
  return (
    <Link to={chinese ? "/zh/download" : "/download"} reloadDocument className={className}>
      {chinese ? "下载" : "Download"}
    </Link>
  );
}

function MobileNavigation({ locale }: { locale: SiteLocale }) {
  const isChinese = locale === "zh";
  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon-lg" className="md:hidden" />}
        aria-label={isChinese ? "网站菜单" : "Site menu"}
      >
        <Menu aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={isChinese ? "网站导航" : "Site navigation"}
        className="w-48 gap-1 md:hidden"
      >
        <SectionLinks
          locale={locale}
          className={cn(navLink, "type-navigation min-h-11 px-2.5 hover:bg-muted")}
        />
        <DownloadLink locale={locale} className={cn(buttonVariants({ size: "lg" }), "mt-1")} />
      </PopoverContent>
    </Popover>
  );
}

function HomeLink({ locale, className }: { locale: SiteLocale; className: string }) {
  const chinese = locale === "zh";
  return (
    <Link
      to={chinese ? "/zh" : "/"}
      aria-label={chinese ? "Subrosa 首页" : "Subrosa home"}
      className="inline-flex min-h-11 shrink-0 items-center rounded-sm"
    >
      <LogoLockup alt="" className={className} />
    </Link>
  );
}

export function SiteHeader({ locale }: { locale: SiteLocale }) {
  const isChinese = locale === "zh";
  return (
    <header className="page-gutter shrink-0">
      <nav
        aria-label={isChinese ? "主导航" : "Primary"}
        className="mx-auto flex min-h-(--site-header-height) max-w-(--breakpoint-2xl) items-center justify-between gap-4"
      >
        <HomeLink locale={locale} className="h-6.5 lg:h-8" />
        <div className="flex items-center gap-1 md:gap-5 lg:gap-7">
          <div className="hidden items-center gap-5 md:flex lg:gap-8">
            <SectionLinks
              locale={locale}
              className="type-navigation inline-flex min-h-11 items-center rounded-sm font-medium whitespace-nowrap text-foreground transition-colors hover:text-brand-text aria-[current=page]:text-brand-text"
            />
          </div>
          <div className="flex items-center gap-1 lg:gap-2">
            <LanguageSwitcher locale={locale} />
            <GitHubLink locale={locale} />
            <DownloadLink
              locale={locale}
              className={cn(buttonVariants({ size: "lg" }), "hidden md:inline-flex")}
            />
            <MobileNavigation locale={locale} />
          </div>
        </div>
      </nav>
    </header>
  );
}

/** The compact footer: copyright on one side, links on the other. */
function CompactFooter({
  locale,
  roomy = false,
  children,
}: {
  locale: SiteLocale;
  roomy?: boolean;
  children?: ReactNode;
}) {
  const isChinese = locale === "zh";
  const link = "inline-flex min-h-8 items-center transition-colors hover:text-foreground";
  return (
    <footer
      className={cn(
        "page-gutter relative z-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-border bg-background text-muted-foreground",
        roomy ? "py-5 text-sm" : "py-3 text-xs",
      )}
    >
      <div className="flex items-center gap-3">
        {roomy && <LogoMark alt="" className="h-5" />}
        <p>
          © 2026{" "}
          <a href={site.company} className="transition-colors hover:text-foreground">
            {site.publisher}
          </a>
        </p>
      </div>
      <nav aria-label={isChinese ? "页脚导航" : "Footer"} className="flex flex-wrap gap-x-5">
        {children}
        <a href={site.repo} className={link}>
          GitHub
        </a>
        <Link to="/contact" hrefLang="en" className={link}>
          {isChinese ? "联系（英文）" : "Contact"}
        </Link>
        <Link to="/privacy" hrefLang="en" className={link}>
          {isChinese ? "隐私（英文）" : "Privacy"}
        </Link>
        <Link to="/terms" hrefLang="en" className={link}>
          {isChinese ? "条款（英文）" : "Terms"}
        </Link>
      </nav>
    </footer>
  );
}

/** The footer of the homepage and the other site pages. */
export function SiteFooter({ locale }: { locale: SiteLocale }) {
  const link = "inline-flex min-h-8 items-center transition-colors hover:text-foreground";
  return (
    <CompactFooter locale={locale} roomy>
      <SectionLinks locale={locale} className={link} />
      <DownloadLink locale={locale} className={link} />
    </CompactFooter>
  );
}

/** The one-line footer of docs pages, across the full width of the viewport. */
export function DocsFooter({ locale }: { locale: SiteLocale }) {
  return <CompactFooter locale={locale} />;
}

/**
 * Site links at the foot of the docs menu on narrow screens.
 * There the docs bar replaces the site header, so the menu carries its links.
 */
export function DocsMenuLinks({ locale }: { locale: SiteLocale }) {
  return (
    <div className="flex items-center gap-1 md:hidden">
      <DownloadLink locale={locale} className={cn(buttonVariants({ size: "lg" }), "flex-1")} />
      <GitHubLink locale={locale} />
      <LanguageSwitcher locale={locale} />
    </div>
  );
}
