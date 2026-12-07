import { GithubLogoIcon, ListIcon } from "@phosphor-icons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LogoLockup } from "@/components/site/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { languageTags, type SiteLocale } from "@/lib/locales";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const navLink =
  "type-label inline-flex min-h-10.5 items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground";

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
      className={cn(navLink, className)}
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
      className={cn(navLink, "min-h-11 whitespace-nowrap sm:mr-1")}
    >
      {next === "zh" ? "简体中文" : "English"}
    </a>
  );
}

function MobileNavigation({ locale }: { locale: SiteLocale }) {
  const isChinese = locale === "zh";
  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon-lg" className="size-11 sm:hidden" />}
        aria-label={isChinese ? "网站菜单" : "Site menu"}
      >
        <ListIcon aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={isChinese ? "网站导航" : "Site navigation"}
        className="w-48 gap-1 sm:hidden"
      >
        <SectionLinks locale={locale} className="px-2.5 hover:bg-accent" />
        <Link
          to={isChinese ? "/zh/install" : "/install"}
          reloadDocument
          className={cn(buttonVariants({ variant: "cta" }), "mt-1 min-h-11")}
        >
          {isChinese ? "安装" : "Install"}
        </Link>
      </PopoverContent>
    </Popover>
  );
}

export function SiteHeader({ locale }: { locale: SiteLocale }) {
  const isChinese = locale === "zh";
  return (
    <header className="page-gutter shrink-0 [--label-font-size:0.9375rem]">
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
            className={buttonVariants({
              variant: "ghost",
              size: "icon-lg",
              className: "max-sm:size-11",
            })}
          >
            <GithubLogoIcon aria-hidden weight="fill" />
          </a>
          <Link
            to={isChinese ? "/zh/install" : "/install"}
            className={cn(buttonVariants({ variant: "cta" }), "hidden h-8.5 px-4 sm:inline-flex")}
          >
            {isChinese ? "安装" : "Install"}
          </Link>
          <MobileNavigation locale={locale} />
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter({ locale }: { locale: SiteLocale }) {
  const isChinese = locale === "zh";
  return (
    <footer className="page-gutter flex min-h-14 shrink-0 flex-col items-center justify-between gap-x-6 border-t border-border pt-1.5 pb-3 [--label-font-size:0.75rem] sm:flex-row-reverse sm:flex-wrap sm:pb-1.5 sm:[--label-font-size:0.8125rem]">
      <nav
        aria-label={isChinese ? "法律信息" : "Legal"}
        className="flex items-center gap-3 sm:gap-5"
      >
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
      <p className="text-center text-xs text-muted-foreground sm:text-[0.8125rem]">
        © 2026 {site.publisher} {isChinese ? "保留所有权利。" : "All Rights Reserved."}
      </p>
    </footer>
  );
}
