import { globSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { getSlugs } from "fumadocs-core/source";
import mdx from "fumadocs-mdx/vite";
import { defineConfig } from "vite";
import release from "./content/release.json" with { type: "json" };
import { markdownPages } from "./src/lib/markdown-pages.ts";
import { site } from "./src/lib/site.ts";

const docsPages = [
  ["content/docs", "/docs"],
  ["content/docs-zh", "/zh/docs"],
].flatMap(([cwd, base]) =>
  globSync("**/*.{md,mdx}", { cwd }).map((file) => ({ path: [base, ...getSlugs(file)].join("/") })),
);

export default defineConfig({
  preview: { host: "127.0.0.1" },
  resolve: { tsconfigPaths: true },
  plugins: [
    mdx(),
    tailwindcss(),
    tanstackStart({
      router: { codeSplittingOptions: { defaultBehavior: [["loader", "component"]] } },
      pages: [
        { path: "/" },
        { path: "/zh" },
        { path: "/why", sitemap: { exclude: true } },
        { path: "/zh/why", sitemap: { exclude: true } },
        // Downloads join the sitemap once a public release is out.
        { path: "/download", sitemap: { exclude: !release.tag } },
        { path: "/zh/download", sitemap: { exclude: !release.tag } },
        { path: "/terms", sitemap: { exclude: true } },
        { path: "/privacy", sitemap: { exclude: true } },
        { path: "/contact" },
        { path: "/llms.txt" },
        { path: "/benchmark-data.json", sitemap: { exclude: true } },
        ...markdownPages.map((path) => ({
          path: `/docs-text/${path}.md`,
          sitemap: { exclude: true },
        })),
        { path: "/search-index.json", sitemap: { exclude: true } },
        { path: "/zh/search-index.json", sitemap: { exclude: true } },
        ...docsPages,
      ],
      prerender: { enabled: true, crawlLinks: false, autoSubfolderIndex: false, failOnError: true },
      sitemap: { host: site.url },
    }),
    react(),
  ],
});
