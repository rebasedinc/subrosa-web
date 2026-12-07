import { GithubLogoIcon } from "@phosphor-icons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LogoLockup } from "@/components/site/logo";
import { buttonVariants } from "@/components/ui/button";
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
      className={cn(navLink, "ml-auto sm:ml-0 sm:mr-1")}
    >
      {next === "zh" ? "简体中文" : "English"}
    </a>
  );
}

export function SiteHeader({ locale }: { locale: SiteLocale }) {
  const isChinese = locale === "zh";
  const docsRoute = isChinese ? "/zh/docs/$" : "/docs/$";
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
        <div className="col-span-2 row-start-2 flex items-center gap-4 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:gap-5">
          {sections.map(({ slug, ...labels }) => (
            <Link
              key={slug}
              to={docsRoute}
              params={{ _splat: slug }}
              activeOptions={{ exact: slug !== "benchmarks" }}
              reloadDocument
              className={navLink}
            >
              {labels[locale]}
            </Link>
          ))}
          <div className="ml-auto sm:hidden">
            <LanguageLink locale={locale} />
          </div>
        </div>
        <div className="col-start-2 row-start-1 flex items-center justify-self-end gap-2 sm:col-start-3">
          <div className="hidden sm:block">
            <LanguageLink locale={locale} />
          </div>
          <a
            href={site.repo}
            aria-label={isChinese ? "Subrosa 的 GitHub 仓库" : "Subrosa on GitHub"}
            className={buttonVariants({ variant: "ghost", size: "icon-lg" })}
          >
            <GithubLogoIcon aria-hidden weight="fill" />
          </a>
          <Link
            to={isChinese ? "/zh/install" : "/install"}
            className={cn(buttonVariants({ variant: "cta" }), "h-8.5 px-4")}
          >
            {isChinese ? "安装" : "Install"}
          </Link>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter({ locale }: { locale: SiteLocale }) {
  const isChinese = locale === "zh";
  return (
    <footer className="page-gutter flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-x-6 border-t border-border py-1.5 [--label-font-size:0.9375rem]">
      <p className="text-sm text-muted-foreground">
        © 2026 {site.publisher} {isChinese ? "保留所有权利。" : "All Rights Reserved."}
      </p>
      <nav
        aria-label={isChinese ? "法律信息" : "Legal"}
        className="ml-auto flex items-center gap-5"
      >
        <Link to="/terms" hrefLang="en" className={navLink}>
          {isChinese ? "条款（英文）" : "Terms"}
        </Link>
        <Link to="/privacy" hrefLang="en" className={navLink}>
          {isChinese ? "隐私（英文）" : "Privacy"}
        </Link>
      </nav>
    </footer>
  );
}
