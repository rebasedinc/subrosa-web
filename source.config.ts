import { rehypeCodeDefaultOptions, remarkMdxMermaid } from "fumadocs-core/mdx-plugins";
import { defineConfig, defineDocs } from "fumadocs-mdx/config";
import type { Element, ElementContent } from "hast";
import type { ShikiTransformer } from "shiki";

export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    postprocess: {
      includeProcessedMarkdown: {
        output: "function",
        mdxAsPlaceholder: [
          "DailyBenchmarks",
          "RunSummary",
          "ColdBuildSummary",
          "Finding",
          "EvidenceLink",
          "ArchiveSizes",
          "CompatibilitySummary",
          "ResolutionSummary",
          "HostResults",
          "BinaryFootprint",
          "DocsRebuildTable",
          "ReportSource",
          "CiExample",
          "ReleaseGuides",
          "DistributionComparison",
          "BuildCompatibility",
          "ResolutionComparison",
        ],
        filterElement(node) {
          // These figures illustrate the adjacent prose and the exact measurements table.
          if (
            node.type === "mdxJsxFlowElement" &&
            node.name &&
            ["BenchmarkOverview", "WorkflowComparison"].includes(node.name)
          )
            return false;
          return true;
        },
      },
    },
  },
});
export const docsZh = defineDocs({ dir: "content/docs-zh" });

function firstText(node: ElementContent): { value: string } | undefined {
  if (node.type === "text") return node;
  if (node.type === "element") {
    for (const child of node.children) {
      const text = firstText(child);
      if (text) return text;
    }
  }
}

function lineText(node: ElementContent): string {
  if (node.type === "text") return node.value;
  return node.type === "element" ? node.children.map(lineText).join("") : "";
}

/**
 * Terminal transcripts (```console): the command stands out, the `$` prompt and the output stay quiet,
 * and the copy button copies only the commands. Fumadocs leaves `.nd-copy-ignore` out of the copy.
 */
const terminal: ShikiTransformer = {
  name: "subrosa:terminal",
  code(code: Element) {
    if (!["console", "shellsession"].includes(this.options.lang)) return;
    const children = code.children;
    for (let index = 0; index < children.length; index++) {
      const line = children[index];
      if (line.type !== "element") continue;
      const command = lineText(line).startsWith("$ ");
      this.addClassToHast(
        line,
        command ? "terminal-command" : ["terminal-output", "nd-copy-ignore"],
      );
      if (command) {
        const text = firstText(line);
        if (text) text.value = text.value.replace(/^\$ /, "");
        line.children.unshift({
          type: "element",
          tagName: "span",
          properties: { className: ["terminal-prompt", "nd-copy-ignore"] },
          children: [{ type: "text", value: "$ " }],
        });
      } else {
        // Leave the line break after an output line out of the copy as well.
        const next = children[index + 1];
        if (next?.type === "text" && next.value === "\n")
          children[index + 1] = {
            type: "element",
            tagName: "span",
            properties: { className: ["nd-copy-ignore"], hidden: true },
            children: [next],
          };
      }
    }
  },
};

export default defineConfig({
  mdxOptions: {
    // ```mermaid blocks become <Mermaid />, so a diagram stays plain text in the Markdown source.
    remarkPlugins: (plugins) => [remarkMdxMermaid, ...plugins],
    rehypeCodeOptions: {
      ...rehypeCodeDefaultOptions,
      transformers: [...(rehypeCodeDefaultOptions.transformers ?? []), terminal],
    },
  },
});
