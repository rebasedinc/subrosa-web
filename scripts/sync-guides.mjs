import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";

const pages = {
  "first-steps.md": "(docs)/quickstart",
  "install.md": "(docs)/install",
  "reference/cargo-commands.md": "(docs)/cargo-commands",
  "reference/support.md": "(docs)/reference/support",
  "agent-workflows.md": "guides/agents",
  ...Object.fromEntries(
    [
      "async-builds",
      "ci",
      "containers",
      "editors",
      "export",
      "manifest",
      "migrate",
      "parallel-work",
    ].map((name) => [name + ".md", "guides/" + name]),
  ),
};

// These pages are maintained around website entry points and translated alongside them.
const websiteGuides = new Set([
  "first-steps.md",
  "agent-workflows.md",
  "ci.md",
  "containers.md",
  "editors.md",
  "migrate.md",
  "parallel-work.md",
]);

const parse = unified().use(remarkParse).use(remarkGfm);
const mdx = unified().use(remarkStringify).use(remarkGfm).use(remarkMdx);

export function guideBody(markdown, name, revision) {
  const tree = parse.parse(markdown);
  if (tree.children[0]?.type !== "heading" || tree.children[0].depth !== 1)
    throw new Error(`Missing title in ${name}`);
  tree.children.shift();
  const source = `https://github.com/rebasedinc/subrosa/blob/${revision}/`;
  function links(node) {
    if (
      ["link", "image", "definition"].includes(node.type) &&
      !/^[a-z][a-z\d+.-]*:|^\/\//i.test(node.url)
    ) {
      const url = new URL(node.url, new URL("docs/guides/" + name, source));
      const path = url.pathname.slice(new URL(source).pathname.length);
      const local = pages[path.replace(/^docs\/guides\//, "")];
      if (local && !url.hash) node.url = "/docs/" + local.replace("(docs)/", "") + url.search;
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
  return mdx.stringify(tree);
}

export async function syncGuides(revision, readGuide) {
  if (!/^[a-f0-9]{40}$/.test(revision)) throw new Error("Expected the full release revision");
  for (const [name, page] of Object.entries(pages)) {
    if (websiteGuides.has(name)) continue;
    const target = join("content/docs", page + ".mdx");
    const current = await readFile(target, "utf8");
    const header = current.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n/);
    if (!header) throw new Error(`Missing frontmatter in ${target}`);
    const markdown = await readGuide(name);
    await writeFile(target, header[0] + "\n" + guideBody(markdown, name, revision));
  }
}

if (import.meta.main) {
  const { revision } = JSON.parse(await readFile("content/release.json", "utf8"));
  await syncGuides(revision, async (name) => {
    const url = `https://raw.githubusercontent.com/rebasedinc/subrosa/${revision}/docs/guides/${name}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`${url} returned ${response.status}`);
    return response.text();
  });
}
