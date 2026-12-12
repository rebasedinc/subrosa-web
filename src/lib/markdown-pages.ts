import { renderPlaceholder } from "fumadocs-core/mdx-plugins/remark-llms.runtime";
import { markdownTable } from "fumadocs-core/mdx-plugins/stringifier";
import type { InferPageType } from "fumadocs-core/source";
import report from "../../content/benchmark-report.json";
import release from "../../content/release.json";
import { coldBuildSummary, finding } from "@/components/benchmarks/summary";
import { ciWorkflow } from "@/components/site/ci-example";
import { run as archive } from "@/lib/benchmark-runs/2026-12-06";
import { coverage, coverageHeaders, evidenceUrl, nativeSummary } from "@/lib/benchmark-report";
import { guideHref } from "@/lib/release-guides";
import { site } from "@/lib/site";
import type { source } from "@/lib/source";

type DocsPage = InferPageType<typeof source>;

export function markdownUrl(slugs: string[]) {
  return `${site.url}/docs-text/${slugs.length ? slugs.join("/") : "index"}.md`;
}

function measurements(hostName?: string) {
  const hosts = hostName
    ? report.platforms.filter((host) => host.name === hostName)
    : report.platforms;
  if (hostName && (!coverage || !hosts.length)) return "";
  const timings = [
    "Workflow",
    "Measurement",
    "Comparator",
    "Pairs",
    "Wall (s)",
    "CPU (s)",
    "Peak memory (MiB)",
    coverage ? "Wall time result" : "Device writes (MiB)",
  ];
  const disk = ["Retained files", "Comparator", "Logical (MiB)", "Allocated (MiB)"];
  return [
    `Measured revision: \`${report.revision}\`. Each pair gives the comparator first and Subrosa second.`,
    markdownTable([
      ["Host", "Hardware", "Logical CPUs", "Memory", "CPU allocation"],
      ...report.machines.filter(([name]) => !hostName || name === hostName),
    ]),
    ...hosts.flatMap((host) => [
      `### ${host.name}`,
      host.samples.length ? markdownTable([timings, ...host.samples]) : "No timing pair completed.",
      ...(host.disk.length ? [markdownTable([disk, ...host.disk])] : []),
    ]),
  ].join("\n\n");
}

function archivedRow(
  name: string,
  row:
    | (typeof archive.docsRebuildRuns)[number]
    | (typeof archive.workflowHosts)[number]["concurrent"],
) {
  return [
    name,
    String(row.cargoMs),
    String(row.subrosaMs),
    String(row.pairs),
    `[${row.revision}](${row.evidence})`,
  ];
}

const archivedHeader = [
  "Workload",
  "Cargo (ms)",
  "Subrosa (ms)",
  "Pairs",
  "Measured revision and raw data",
];

export async function pageMarkdown(page: DocsPage) {
  const processed = await page.data.getText("processed");
  const body = await renderPlaceholder(processed, {
    DailyBenchmarks: ({ attributes: { hostName } }) => {
      if (hostName !== undefined && typeof hostName !== "string")
        throw new Error("Invalid benchmark host");
      return measurements(hostName);
    },
    ColdBuildSummary: () => coldBuildSummary(false) ?? "",
    Finding: ({ attributes }) => finding(attributes.kind, false) ?? "",
    RunSummary: () =>
      coverage
        ? [...nativeSummary(false), markdownTable([coverageHeaders, ...coverage])].join("\n\n")
        : "",
    EvidenceLink: ({ attributes: { file }, children }) => {
      if (typeof file !== "string") throw new Error("Missing benchmark evidence file");
      const url = evidenceUrl(file);
      return `[${children}](${url})`;
    },
    DistributionComparison: () =>
      markdownTable([
        ["Host", "Executable (MiB)", "Archive (MiB)"],
        ...report.distribution.sizes.map((row) => [
          row.name,
          row.subrosa.toFixed(2),
          row.download.toFixed(2),
        ]),
      ]),
    ResolutionComparison: () => {
      const { completed, cargo, subrosa, joint, exact } = report.resolution;
      const labels = [
        "Completed",
        "Cargo resolved",
        "Subrosa resolved",
        "Both resolved among Cargo successes",
        "Exact matches among joint successes",
      ];
      const rows = [completed, cargo, subrosa, joint, exact].map(({ count, total }, i) => [
        labels[i],
        String(count),
        String(total),
      ]);
      return markdownTable([
        ["Resolution at " + report.resolution.revision, "Crates", "Compared"],
        ...rows,
      ]);
    },
    BuildCompatibility: () =>
      markdownTable([
        ["Revision", "Selected", "Judged", "Matched"],
        [
          report.compatibility.revision,
          String(report.compatibility.selected),
          String(report.compatibility.judged),
          String(report.compatibility.matched),
        ],
      ]),
    HostResults: ({ attributes }) => {
      const host = archive.workflowHosts.find((host) => host.slug === attributes.slug);
      if (!host) throw new Error(`Unknown archived host: ${attributes.slug}`);
      return markdownTable([
        archivedHeader,
        archivedRow("Concurrent builds", host.concurrent),
        archivedRow("Second worktree", host.secondWorktree),
        archivedRow("First edit", host.firstEdit),
      ]);
    },
    DocsRebuildTable: () =>
      markdownTable([
        archivedHeader,
        ...archive.docsRebuildRuns.map((row) => archivedRow(row.host, row)),
      ]),
    BinaryFootprint: () =>
      markdownTable([
        ["Tool", "Version", "Uncompressed bytes"],
        ...archive.binaryFootprint.map((row) => [row.tool, row.version, String(row.bytes)]),
      ]),
    ReportSource: () => `[Archived measurement report](${archive.workflowResults})`,
    CiExample: () => `\`\`\`yaml\n${ciWorkflow}\n\`\`\``,
    ReleaseGuides: () =>
      (release.guides as string[])
        .map((path) => `- [${path}](${guideHref(path.slice("docs/guides/".length))})`)
        .join("\n"),
  });
  if (body.includes("\0")) throw new Error(`Unexpanded Markdown component in ${page.url}`);
  const lead = page.data.description ? `> ${page.data.description}\n\n` : "";
  // Links in examples are literal input. Rewrite only prose outside fenced code blocks.
  const absolute = body
    .split(/(^[ \t]*`{3,}[^\n]*\n[\s\S]*?^[ \t]*`{3,}[ \t]*$)/gm)
    .map((part, index) =>
      index % 2
        ? part
        : part.replace(/\]\(\/(?!\/)([^)\s]*)\)/g, (_, target: string) => {
            const url = new URL("/" + target, site.url);
            if (url.pathname === "/docs" || url.pathname.startsWith("/docs/")) {
              return `](${markdownUrl(url.pathname.split("/").slice(2).filter(Boolean))}${url.search}${url.hash})`;
            }
            return `](${url.href})`;
          }),
    )
    .join("");
  return `# ${page.data.title}\n\n${lead}${absolute.trim()}\n`;
}
