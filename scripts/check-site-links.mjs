import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { site } from "../src/lib/site.ts";

const output = "dist/client";
const origin = new URL(site.url).origin;
const files = new Set();
const pages = new Map();

function routeFor(path) {
  return (
    path
      .replace(/(^|\/)index\.html$/, "$1")
      .replace(/\.html$/, "")
      .replace(/\/$/, "") || "/"
  );
}

for await (const file of new Bun.Glob("**/*").scan({ cwd: output, onlyFiles: true })) {
  files.add(`/${file}`);
  if (!file.endsWith(".html")) continue;

  const anchors = new Set();
  const hrefs = new Set();
  let markdownAlternate;
  const rewriter = new HTMLRewriter()
    .on("[id]", {
      element(element) {
        anchors.add(element.getAttribute("id"));
      },
    })
    .on('link[rel="alternate"][type="text/markdown"]', {
      element(element) {
        markdownAlternate = element.getAttribute("href");
      },
    })
    .on("a[href]", {
      element(element) {
        hrefs.add(element.getAttribute("href"));
      },
    });

  rewriter.transform(await Bun.file(`${output}/${file}`).text());
  pages.set(routeFor(`/${file}`), { anchors, hrefs, markdownAlternate });
}

if (pages.size === 0) throw new Error("Build the site before checking links.");

const failures = [];
for (const [route, { hrefs }] of pages) {
  for (const href of hrefs) {
    const target = new URL(href, `${origin}${route}`);
    if (target.origin !== origin) continue;

    const path = decodeURIComponent(target.pathname);
    const page = pages.get(routeFor(path));
    const fragment = decodeURIComponent(target.hash.slice(1)).split(":~:")[0];

    if (!page && !files.has(path)) {
      failures.push(`${route} → ${href} (missing path)`);
    } else if (page && fragment && !page.anchors.has(fragment)) {
      failures.push(`${route} → ${href} (missing anchor)`);
    }
  }
}

const markdown = unified().use(remarkParse).use(remarkGfm);
const full = await Bun.file(`${output}/llms-full.txt`).text();
const agentIndex = await Bun.file(`${output}/llms.txt`).text();
const docs = [...pages.keys()].filter((route) => route === "/docs" || route.startsWith("/docs/"));
const markdownRoutes = new Map(
  docs.map((route) => [`/docs-text/${route.slice("/docs/".length) || "index"}.md`, route]),
);

function checkMarkdown(node, route) {
  if (["link", "image", "definition"].includes(node.type)) {
    const url = new URL(node.url, origin + route);
    if (url.origin === origin) {
      const path = decodeURIComponent(url.pathname);
      const article = markdownRoutes.get(path);
      const target = pages.get(article ?? routeFor(path));
      if (!files.has(path) && !target)
        failures.push(`${route} → ${node.url} (missing Markdown link target)`);
      if (article && !files.has(path))
        failures.push(`${route} → ${node.url} (missing Markdown file)`);
      if (target && url.hash && !target.anchors.has(decodeURIComponent(url.hash.slice(1)))) {
        failures.push(`${route} → ${node.url} (missing article section)`);
      }
    }
  }
  for (const child of node.children ?? []) checkMarkdown(child, route);
}

checkMarkdown(markdown.parse(agentIndex), "/llms.txt");
for (const [path, route] of markdownRoutes) {
  if (pages.get(route).markdownAlternate !== origin + path)
    failures.push(`${route} does not advertise ${path}`);
  const content = await Bun.file(output + path).text();
  if (!content.trim() || !full.includes(content.trim()))
    failures.push(`${route} missing from /llms-full.txt`);
  checkMarkdown(markdown.parse(content), path);
}

// Compare the Markdown tables to the same published data that a reader can download.
const report = await Bun.file(output + "/benchmark-data.json").json();
const benchmarkText = await Bun.file(output + "/docs-text/benchmarks.md").text();
if (/<[A-Z]\w+\b/.test(benchmarkText))
  failures.push("Agent Markdown contains an unexpanded benchmark component");
for (const line of report.summary?.en ?? []) {
  if (!benchmarkText.includes(line))
    failures.push("Missing report summary in agent Markdown: " + line);
}
const benchmarkPage = markdown.parse(benchmarkText);
const tables = new Map();
let host;
for (const node of benchmarkPage.children) {
  if (node.type === "heading") host = node.depth === 3 ? toString(node) : undefined;
  if (host && node.type === "table") {
    const rows = node.children.slice(1).map((row) => row.children.map((cell) => toString(cell)));
    tables.set(host, [...(tables.get(host) ?? []), ...rows]);
  }
}
for (const platform of report.platforms) {
  if (
    JSON.stringify(tables.get(platform.name) ?? []) !==
    JSON.stringify([...platform.samples, ...platform.disk])
  )
    failures.push(`Agent Markdown measurements differ for ${platform.name}`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `Verified ${pages.size} HTML pages, ${markdownRoutes.size} Markdown copies, the agent index, and the full text.`,
  );
}
