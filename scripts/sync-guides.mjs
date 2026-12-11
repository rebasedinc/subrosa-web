import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";
import {
  guideFile,
  guideHref,
  referenceTopic,
  releaseGuideDirectory,
} from "../src/lib/release-guides.ts";

const parse = unified().use(remarkParse).use(remarkGfm);
const mdx = unified().use(remarkStringify).use(remarkGfm).use(remarkMdx);
const root = "docs/guides/";
const sourceFile = /^docs\/guides\/(?:[\w-]+\/)*[\w-]+\.md$/;

export function renderGuide(markdown, name, revision, sources) {
  const tree = parse.parse(markdown);
  const heading = tree.children.shift();
  if (heading?.type !== "heading" || heading.depth !== 1)
    throw new Error(`Missing title in ${name}`);
  const source = `https://github.com/rebasedinc/subrosa/blob/${revision}/`;
  const prefix = new URL(source).pathname;
  function links(node) {
    if (
      ["link", "image", "definition"].includes(node.type) &&
      !/^[a-z][a-z\d+.-]*:|^\/\//i.test(node.url)
    ) {
      const url = new URL(node.url, new URL(root + name, source));
      const path = url.pathname.slice(prefix.length);
      if (url.pathname.startsWith(prefix) && sources.has(path))
        node.url = guideHref(path.slice(root.length), url.hash, url.search);
      else if (path === "docs/guides/llms.txt") node.url = "/llms.txt";
      else if (path === "benchmarks/README.md" || path === "benchmarks/comparisons.md")
        node.url = "/docs/benchmarks";
      else if (path === "benchmarks/release/README.md")
        node.url = "/docs/benchmarks#disk-and-distribution";
      else if (node.type === "image")
        node.url = url.href.replace(
          source,
          `https://raw.githubusercontent.com/rebasedinc/subrosa/${revision}/`,
        );
      else node.url = url.href;
    }
    if (node.type === "html") throw new Error(`Unexpected HTML in ${name}`);
    for (const child of node.children ?? []) links(child);
  }
  links(tree);
  return { title: toString(heading), body: mdx.stringify(tree) };
}

async function syncGuides({ revision, tag, guides }, readGuide) {
  if (!/^[a-f0-9]{40}$/.test(revision)) throw new Error("Expected the full release revision");
  const sources = new Set(guides);
  if (!sources.has(root + "README.md")) throw new Error("Missing release guide index");
  const directory = join("content/docs", releaseGuideDirectory);
  const stage = await mkdtemp(join(dirname(directory), ".guides-"));
  const updates = [];
  try {
    for (const path of sources) {
      if (!sourceFile.test(path)) throw new Error(`Invalid release guide path: ${path}`);
      const name = path.slice(root.length);
      if (referenceTopic(name)) continue; // The verified CLI writes the five reference topics.
      const page = guideFile(name);
      const target = join("content/docs", page + ".mdx");
      const current = await readFile(target, "utf8").catch((error) => {
        if (error.code !== "ENOENT") throw error;
      });
      const header = current?.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n/)?.[0];
      // Editors can verify newer instructions against the exact binary that will publish them.
      const reviewed = header?.split(/\r?\n/).includes(`reviewedFor: ${revision}`);
      const staged = page.startsWith(releaseGuideDirectory + "/");
      if (!staged && !header) throw new Error(`Missing frontmatter in ${target}`);
      let content = current;
      if (!reviewed) {
        const { title, body } = renderGuide(await readGuide(path), name, tag || revision, sources);
        const frontmatter = staged
          ? `---\ntitle: ${JSON.stringify(title)}\n---\n`
          : header.replace(/^reviewedFor: [^\n]+\n/m, "");
        content = frontmatter + "\n" + body;
      }
      if (staged) {
        const output = join(stage, page.slice(releaseGuideDirectory.length + 1) + ".mdx");
        await mkdir(dirname(output), { recursive: true });
        await writeFile(output, content);
      } else if (!reviewed) {
        updates.push([target, content]);
      }
    }
    for (const [target, content] of updates) await writeFile(target, content);
    await rm(directory, { recursive: true, force: true });
    await rename(stage, directory);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const checkout = process.argv[2];
  if (checkout) {
    const git = (...args) => execFileSync("git", ["-C", checkout, ...args], { encoding: "utf8" });
    const revision = git("rev-parse", "HEAD").trim();
    const guides = git("ls-tree", "-r", "--name-only", revision, root)
      .split("\n")
      .filter((path) => sourceFile.test(path));
    await syncGuides({ revision, guides }, (path) => git("show", revision + ":" + path));
  } else {
    const release = JSON.parse(await readFile("content/release.json", "utf8"));
    // A `<release>-docs` tag supplies documentation written after the frozen release commit.
    const source = release.docs ?? { tag: release.tag, revision: release.revision };
    await syncGuides({ ...source, guides: release.guides }, async (path) => {
      const url = `https://raw.githubusercontent.com/rebasedinc/subrosa/${source.revision}/${path}`;
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error(`${url} returned ${response.status}`);
      return response.text();
    });
  }
}
