import { site } from "@/lib/site";
import { languageTags, type SiteLocale } from "@/lib/locales";

export const socialImages = [
  {
    url: `${site.url}/social/subrosa-dark.png`,
    alt: "White Subrosa lockup on a textured blue and black background.",
  },
  {
    url: `${site.url}/social/subrosa-light.png`,
    alt: "Black Subrosa lockup on a textured blue and white background.",
  },
];

type PageMetadata = {
  path: string;
  title?: string;
  description?: string;
  type?: "website" | "article";
  index?: boolean;
  locale?: SiteLocale;
  alternatePath?: string;
  markdownPath?: string;
};

export function pageHead({
  path,
  title,
  description = site.description,
  type = "website",
  index = true,
  locale = "en",
  alternatePath,
  markdownPath,
}: PageMetadata) {
  const pageTitle = title
    ? `${title} · ${site.name}`
    : locale === "zh"
      ? "Subrosa · Rust 构建系统"
      : "Subrosa · Rust build system";
  const url = `${site.url}${path}`;

  return {
    meta: [
      { title: pageTitle },
      { name: "description", content: description },
      { property: "og:type", content: type },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:locale", content: locale === "zh" ? "zh_CN" : "en_US" },
      { name: "twitter:title", content: pageTitle },
      { name: "twitter:description", content: description },
      ...(index ? [] : [{ name: "robots", content: "noindex" }]),
    ],
    links: [
      { rel: "canonical", href: url },
      ...(markdownPath
        ? [{ rel: "alternate", type: "text/markdown", href: site.url + markdownPath }]
        : []),
      ...(index && alternatePath
        ? [
            { rel: "alternate", hrefLang: languageTags[locale], href: url },
            {
              rel: "alternate",
              hrefLang: languageTags[locale === "zh" ? "en" : "zh"],
              href: `${site.url}${alternatePath}`,
            },
          ]
        : []),
    ],
  };
}

export function websiteSchema(path: string, locale: SiteLocale, description: string) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Subrosa",
      url: `${site.url}${path}`,
      description,
      inLanguage: languageTags[locale],
      publisher: { "@type": "Organization", name: site.publisher },
    }).replaceAll("<", "\\u003c"),
  };
}
