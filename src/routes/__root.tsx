import { createRootRoute, HeadContent, Scripts, useLocation } from "@tanstack/react-router";
import { RootProvider } from "fumadocs-ui/provider/tanstack";
import { Fragment, lazy, Suspense, type ReactNode } from "react";
import { DocsFooter, SiteFooter, SiteHeader } from "@/components/site/chrome";
import { socialImages } from "@/lib/metadata";
import { chineseUi, languageTags, localeForPath } from "@/lib/locales";
import { site } from "@/lib/site";
import stylesheet from "@/styles/site.css?url";

const DocsSearchDialog = lazy(() => import("@/components/site/search-dialog"));
const HomeSpotlight = lazy(() =>
  import("@/components/ui/spotlight-new").then(({ Spotlight }) => ({ default: Spotlight })),
);

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: site.name },
      { name: "description", content: site.description },
      { name: "theme-color", content: "#0a0a0a" },
      { property: "og:site_name", content: site.name },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: socialImages[0].url },
      { name: "twitter:image:alt", content: socialImages[0].alt },
    ],
    links: [
      { rel: "stylesheet", href: stylesheet },
      { rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { rel: "icon", type: "image/svg+xml", sizes: "any", href: "/favicon.svg?v=2" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: SiteDocument,
});

function SiteDocument({ children }: { children: ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const locale = localeForPath(pathname);
  const isHome = pathname === "/" || pathname === "/zh" || pathname === "/zh/";
  // Docs pages end with a one-line footer, so the large footer does not cover the sidebar.
  const isDocs = /^\/(?:zh\/)?docs(?:\/|$)/.test(pathname);
  return (
    <html
      lang={languageTags[locale]}
      prefix="og: https://ogp.me/ns#"
      className="dark"
      style={{ colorScheme: "dark" }}
    >
      <head>
        <HeadContent />
        {/* Open Graph uses ordered image groups. Router-managed meta tags deduplicate properties. */}
        {socialImages.map(({ url, alt }) => (
          <Fragment key={url}>
            <meta property="og:image" content={url} />
            <meta property="og:image:type" content="image/png" />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:alt" content={alt} />
          </Fragment>
        ))}
      </head>
      <body>
        {/* Dark only: the theme is fixed on <html>, so next-themes and the toggle stay off. */}
        <RootProvider
          theme={{ enabled: false }}
          i18n={{ locale, translations: locale === "zh" ? chineseUi : undefined }}
          search={{ SearchDialog: DocsSearchDialog, preload: false }}
        >
          <div className={isHome ? "relative isolate" : "contents"}>
            {isHome && (
              <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <Suspense fallback={null}>
                  <HomeSpotlight />
                </Suspense>
              </div>
            )}
            <div className="flex min-h-svh flex-col">
              {/* On narrow screens the docs bar takes the place of the site header. */}
              <div className={isDocs ? "max-md:hidden" : "contents"}>
                <SiteHeader locale={locale} />
              </div>
              {children}
            </div>
            {isDocs ? <DocsFooter locale={locale} /> : <SiteFooter locale={locale} />}
          </div>
        </RootProvider>
        <Scripts />
      </body>
    </html>
  );
}
