import { readFile, writeFile } from "node:fs/promises";
import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

const parser = unified().use(remarkParse).use(remarkGfm);
const hosts = ["macOS Arm64", "Linux x64", "Linux Arm64", "Windows x64"];
const metrics = [
  "Workflow",
  "Measurement",
  "Comparison tool",
  "Pairs",
  "Wall (s)",
  "CPU (s)",
  "Peak memory (MiB)",
  "Device writes (MiB)",
];
const disk = ["Worktree disk use", "Comparison tool", "Logical size (MiB)", "Allocated size (MiB)"];

export function benchmarkReport(markdown) {
  const revision = /Daily workflow revision `([a-f0-9]{40})` on ([^\n]+?) UTC\./.exec(markdown);
  if (!revision) throw new Error("Missing daily benchmark revision or date");
  const platforms = [];
  let platform;
  for (const node of parser.parse(markdown).children) {
    if (node.type === "heading" && node.depth === 2) {
      const name = toString(node);
      platform = hosts.includes(name) ? { name, samples: [], disk: [] } : undefined;
      if (platform) platforms.push(platform);
    }
    if (!platform || node.type !== "table") continue;
    const [header, ...rows] = node.children.map((row) =>
      row.children.map((cell) => toString(cell)),
    );
    const table = [metrics, disk].find(
      (columns) => JSON.stringify(columns) === JSON.stringify(header),
    );
    if (!table || !rows.length || rows.some((row) => row.length !== table.length))
      throw new Error(`Unexpected benchmark table on ${platform.name}`);
    const field = table === metrics ? "samples" : "disk";
    if (platform[field].length) throw new Error(`Duplicate ${field} on ${platform.name}`);
    platform[field] = rows;
  }
  if (
    new Set(platforms.map((host) => host.name)).size !== hosts.length ||
    platforms.length !== hosts.length ||
    platforms.some((host) => !host.samples.length || !host.disk.length)
  )
    throw new Error("Expected measurements and allocated disk space on all four platforms");
  return { revision: revision[1], date: revision[2], platforms };
}

export const save = (file, value) => writeFile(file, JSON.stringify(value, null, 2) + "\n");

if (import.meta.main) {
  if (process.argv.length !== 3) throw new Error("Pass the path to benchmarks/README.md");
  await save(
    "content/benchmark-report.json",
    benchmarkReport(await readFile(process.argv[2], "utf8")),
  );
}
