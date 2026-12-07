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
  const rewriter = new HTMLRewriter()
    .on("[id]", {
      element(element) {
        anchors.add(element.getAttribute("id"));
      },
    })
    .on("a[href]", {
      element(element) {
        hrefs.add(element.getAttribute("href"));
      },
    });

  rewriter.transform(await Bun.file(`${output}/${file}`).text());
  pages.set(routeFor(`/${file}`), { anchors, hrefs });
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

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Verified internal links on ${pages.size} pages.`);
}
