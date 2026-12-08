import release from "../../../content/release.json";
import { Menu } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LogoLockup } from "@/components/site/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { languageTags, type SiteLocale } from "@/lib/locales";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const navLink =
  "inline-flex min-h-10.5 items-center rounded-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground";

const sections = [
  { slug: "", en: "Docs", zh: "文档" },
  { slug: "guides", en: "Guides", zh: "指南" },
  { slug: "benchmarks", en: "Benchmarks", zh: "性能基准" },
];

function SectionLinks({ locale, className }: { locale: SiteLocale; className?: string }) {
  const docsRoute = locale === "zh" ? "/zh/docs/$" : "/docs/$";
  return sections.map(({ slug, ...labels }) => (
    <Link
      key={slug}
      to={docsRoute}
      params={{ _splat: slug }}
      activeOptions={{ exact: slug !== "benchmarks" }}
      reloadDocument
      className={cn(navLink, "type-navigation", className)}
    >
      {labels[locale]}
    </Link>
  ));
}

function LanguageLink({ locale }: { locale: SiteLocale }) {
  const next = locale === "zh" ? "en" : "zh";
  const href = useRouterState({
    select: ({ location, matches }) => {
      const current = location.pathname.replace(/\/$/, "");
      const page: unknown = matches.at(-1)?.loaderData;
      if (
        page &&
        typeof page === "object" &&
        "alternatePath" in page &&
        typeof page.alternatePath === "string"
      ) {
        return page.alternatePath;
      }
      if (current === "" || current === "/zh") return next === "zh" ? "/zh" : "/";
      if (current === "/install" || current === "/zh/install")
        return next === "zh" ? "/zh/install" : "/install";
      return next === "zh" ? "/zh/docs" : "/docs";
    },
  });
  const language = languageTags[next];
  return (
    <a
      href={href}
      lang={language}
      hrefLang={language}
      className={cn(navLink, "type-navigation min-h-11 whitespace-nowrap sm:mr-1")}
    >
      {next === "zh" ? "简体中文" : "English"}
    </a>
  );
}

function InstallLink({ locale, className }: { locale: SiteLocale; className?: string }) {
  const chinese = locale === "zh";
  return (
    <Link
      to={chinese ? "/zh/install" : "/install"}
      reloadDocument
      className={cn(buttonVariants({ size: "lg" }), className)}
    >
      {chinese ? "安装" : "Install"}
    </Link>
  );
}

function MobileNavigation({ locale }: { locale: SiteLocale }) {
  const isChinese = locale === "zh";
  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon-lg" className="sm:hidden" />}
        aria-label={isChinese ? "网站菜单" : "Site menu"}
      >
        <Menu aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={isChinese ? "网站导航" : "Site navigation"}
        className="w-48 gap-1 sm:hidden"
      >
        <SectionLinks locale={locale} className="px-2.5 hover:bg-muted" />
        <InstallLink locale={locale} className="mt-1" />
      </PopoverContent>
    </Popover>
  );
}

export function SiteHeader({ locale }: { locale: SiteLocale }) {
  const isChinese = locale === "zh";
  return (
    <header className="page-gutter shrink-0">
      <nav
        aria-label={isChinese ? "主导航" : "Primary"}
        className="grid min-h-14 grid-cols-[1fr_auto] items-center gap-x-4 sm:grid-cols-[auto_1fr_auto] sm:gap-x-6"
      >
        <Link
          to={isChinese ? "/zh" : "/"}
          aria-label={isChinese ? "Subrosa 首页" : "Subrosa home"}
          className="flex min-h-14 items-center justify-self-start rounded-sm"
        >
          <LogoLockup alt="" className="h-6.5" />
        </Link>
        <div className="hidden items-center gap-5 sm:flex">
          <SectionLinks locale={locale} />
        </div>
        <div className="flex items-center justify-self-end gap-1 sm:gap-2">
          <LanguageLink locale={locale} />
          <a
            href={site.repo}
            aria-label={isChinese ? "Subrosa 的 GitHub 仓库" : "Subrosa on GitHub"}
            className={buttonVariants({ variant: "ghost", size: "icon-lg" })}
          >
            {/* GitHub's Mark from Primer Octicons. Lucide provides the UI icons. */}
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
              <path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656" />
            </svg>
          </a>
          <InstallLink locale={locale} className="hidden sm:inline-flex" />
          <MobileNavigation locale={locale} />
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter({ locale }: { locale: SiteLocale }) {
  const isChinese = locale === "zh";
  return (
    <footer className="page-gutter flex min-h-14 shrink-0 flex-col items-center justify-between gap-x-6 border-t border-border pt-1.5 pb-3 text-xs sm:flex-row-reverse sm:flex-wrap sm:pb-1.5 sm:text-label">
      <nav
        aria-label={isChinese ? "法律信息" : "Legal"}
        className="flex items-center gap-3 sm:gap-5"
      >
        {release.tag && (
          <a href={`${site.repo}/releases/tag/${release.tag}`} className={navLink}>
            {release.tag.replace("subrosa-", "")}
          </a>
        )}
        <Link to="/terms" hrefLang="en" className={navLink}>
          {isChinese ? "条款（英文）" : "Terms"}
        </Link>
        <Separator
          orientation="vertical"
          aria-hidden
          className="h-3 data-vertical:self-center sm:hidden"
        />
        <Link to="/privacy" hrefLang="en" className={navLink}>
          {isChinese ? "隐私（英文）" : "Privacy"}
        </Link>
      </nav>
      <p className="text-center text-muted-foreground">
        © 2026 {site.publisher} {isChinese ? "保留所有权利。" : "All Rights Reserved."}
      </p>
    </footer>
  );
}
