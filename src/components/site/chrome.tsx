import { Check, Globe, Menu } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LogoLockup } from "@/components/site/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { languageTags, type SiteLocale } from "@/lib/locales";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const navLink =
  "inline-flex items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground aria-current:text-foreground aria-[current=page]:text-foreground";

const footerLink = cn(navLink, "min-h-8");

const sections = [
  { slug: "concepts", en: "Why", zh: "为何选择" },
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

function LanguageLinks({
  locale,
  className,
  showCheck = false,
}: {
  locale: SiteLocale;
  className: string;
  showCheck?: boolean;
}) {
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
      if (current === "/install" || current === "/zh/install")
        return { currentHref, alternateHref: `${prefix}/install` };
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
        className={className}
      >
        {languageNames[language]}
        {showCheck && current && <Check data-icon="inline-end" aria-hidden />}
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
        <LanguageLinks
          locale={locale}
          showCheck
          className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "justify-between")}
        />
      </PopoverContent>
    </Popover>
  );
}

function InstallLink({ locale, className }: { locale: SiteLocale; className: string }) {
  const chinese = locale === "zh";
  return (
    <Link to={chinese ? "/zh/install" : "/install"} reloadDocument className={className}>
      {chinese ? "安装" : "Install"}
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
        <InstallLink locale={locale} className={cn(buttonVariants({ size: "lg" }), "mt-1")} />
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
        className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 lg:min-h-18"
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
            <InstallLink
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

function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <h2 className="mb-1 font-medium text-foreground">{title}</h2>
      {children}
    </div>
  );
}

export function SiteFooter({ locale }: { locale: SiteLocale }) {
  const isChinese = locale === "zh";
  return (
    <footer className="shrink-0">
      <Separator aria-hidden />
      <div className="page-gutter">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 pt-8 pb-6 md:flex-row md:items-end md:justify-between md:gap-12 md:pt-12 md:pb-8">
          <HomeLink locale={locale} className="h-8 md:h-10" />
          <div className="flex w-full flex-col gap-6 md:w-auto md:gap-10">
            <nav
              aria-label={isChinese ? "页脚导航" : "Footer navigation"}
              className="grid grid-cols-3 gap-3 text-sm sm:gap-10 md:text-base lg:gap-16"
            >
              <FooterGroup title={isChinese ? "浏览" : "Explore"}>
                <SectionLinks locale={locale} className={footerLink} />
              </FooterGroup>
              <FooterGroup title={isChinese ? "项目" : "Project"}>
                <a href={site.repo} className={footerLink}>
                  GitHub
                </a>
                <InstallLink locale={locale} className={footerLink} />
              </FooterGroup>
              <FooterGroup title={isChinese ? "公司" : "Company"}>
                <Link to="/privacy" hrefLang="en" className={footerLink}>
                  {isChinese ? "隐私（英文）" : "Privacy"}
                </Link>
                <Link to="/terms" hrefLang="en" className={footerLink}>
                  {isChinese ? "条款（英文）" : "Terms"}
                </Link>
                <a href="https://www.rebasedinc.com/contact" className={footerLink}>
                  {isChinese ? "联系" : "Contact"}
                </a>
              </FooterGroup>
            </nav>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-xs text-muted-foreground sm:text-sm md:justify-start">
              <nav
                aria-label={isChinese ? "页脚语言" : "Footer languages"}
                className="flex items-center gap-3"
              >
                <Globe aria-hidden className="size-4" />
                <LanguageLinks locale={locale} className={footerLink} />
              </nav>
              <p className="text-center md:text-left">
                © 2026 {site.publisher} {isChinese ? "保留所有权利。" : "All Rights Reserved."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
