import report from "../../content/benchmark-report.json";
import release from "../../content/release.json";
import { site } from "./site";

// Native reports include command coverage. The earlier protocol counted workflows separately.
const native = report as typeof report & {
  coverage?: string[][];
  summary?: { en: string[]; zh: string[] };
};
export const coverage = native.coverage;
export const nativeSummary = (zh: boolean) => native.summary?.[zh ? "zh" : "en"] ?? [];
export const coverageHeaders = ["Host", "Commands", "Faster than Cargo", "Ties", "Slower"];
export const concurrent = coverage
  ? "ripgrep cold, 5 distinct worktrees per project"
  : "ripgrep cold, 5 clients of each";

export function evidenceUrl(file: string) {
  // The archive sizes still come from the v0.1 release rehearsal.
  if (file === "archives.json" || !coverage) return `/benchmark-evidence/v0.1/${file}`;
  const ref =
    release.tag === report.tag && "docs" in release
      ? (release.docs as { revision: string }).revision
      : report.tag;
  const path = file === "coverage.json" ? "commands.csv" : "README.md";
  return `${site.repo}/blob/${ref}/benchmarks/raw/${report.version}/${path}`;
}
