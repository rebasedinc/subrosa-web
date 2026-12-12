import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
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
const hardware = [
  "Host",
  "Hardware",
  "Logical CPUs",
  "Installed memory",
  "Benchmark CPU allocation",
];

const resolutionRows = {
  completed: "Selected crates with a result",
  subrosa: "Subrosa resolved among completed comparisons",
  cargo: "Cargo resolved among completed comparisons",
  joint: "Subrosa resolved where Cargo resolved",
  exact: "Exact package versions, features, and bindings among joint successes",
};

function resolutionReport(markdown) {
  const revision =
    /^Subrosa `([a-f0-9]{40})` and Cargo read crates\.io index `([a-f0-9]{40})`/im.exec(markdown);
  if (!revision) throw new Error("Missing resolver or registry index revision");
  const table = parser
    .parse(markdown)
    .children.find(
      (node) => node.type === "table" && toString(node.children[0].children[0]) === "Measure",
    );
  const rows = new Map(
    table?.children
      .slice(1)
      .map((row) => [toString(row.children[0]).toLowerCase(), toString(row.children[1])]),
  );
  const counts = Object.fromEntries(
    Object.entries(resolutionRows).map(([key, label]) => {
      const match = /^([\d,]+) \/ ([\d,]+) \([\d.]+%\)$/.exec(rows.get(label.toLowerCase()) ?? "");
      if (!match) throw new Error(`Missing resolution counts for ${label}`);
      const count = Number(match[1].replaceAll(",", ""));
      const total = Number(match[2].replaceAll(",", ""));
      if (
        !Number.isSafeInteger(count) ||
        !Number.isSafeInteger(total) ||
        count > total ||
        total < 1
      )
        throw new Error(`Invalid resolution counts for ${label}`);
      return [key, { count, total }];
    }),
  );
  if (
    counts.completed.count !== counts.completed.total ||
    counts.subrosa.total !== counts.completed.count ||
    counts.cargo.total !== counts.completed.count ||
    counts.joint.total !== counts.cargo.count ||
    counts.joint.count > counts.subrosa.count ||
    counts.exact.total !== counts.joint.count
  )
    throw new Error("Inconsistent resolution denominators");
  return { revision: revision[1], index: revision[2], ...counts };
}

function distributionReport(markdown) {
  const revision =
    /^The four native (?:GitHub runners|hosts)\b.*?revision `([a-f0-9]{40})`\./m.exec(markdown);
  const table = parser
    .parse(markdown)
    .children.find(
      (node) =>
        node.type === "table" &&
        toString(node.children[0].children[1]).toLowerCase() === "subrosa executable",
    );
  const rows = table?.children.slice(1).map((row) => row.children.map((cell) => toString(cell)));
  if (
    !revision ||
    !rows ||
    rows.length !== hosts.length ||
    !hosts.every((host) => rows.some(([name]) => name === host))
  )
    throw new Error("Expected standalone executable sizes on all four platforms");
  const sizes = rows.map(([name, subrosa, cargo, , download]) => {
    const values = [subrosa, cargo, download]
      .map((value) => /^([\d.]+) MiB$/.exec(value)?.[1])
      .map(Number);
    if (values.some((value) => !Number.isFinite(value) || value <= 0))
      throw new Error(`Invalid executable size on ${name}`);
    return { name, subrosa: values[0], cargo: values[1], download: values[2] };
  });
  return { revision: revision[1], sizes };
}

function compatibilityReport(markdown) {
  const revision = /\bmeasured subrosa `([a-f0-9]{40})`\./i.exec(markdown);
  const table = parser.parse(markdown).children.find((node) => {
    if (node.type !== "table") return false;
    const [result, count] = node.children[0].children.map((cell) => toString(cell));
    return result === "Result" && count === "Crates";
  });
  const classes = ["equal", "subrosa", "boundary", "timeout", "cargo", "prerequisite", "No result"];
  const rows = table?.children.slice(1).map((row) => row.children.map((cell) => toString(cell)));
  const counts = new Map(
    rows?.map(([key, value]) => [
      key,
      /^\d+(?:,\d{3})*$/.test(value ?? "") ? Number(value.replaceAll(",", "")) : NaN,
    ]),
  );
  if (
    !revision ||
    rows?.length !== classes.length ||
    classes.some((key) => {
      const count = counts.get(key);
      return !Number.isSafeInteger(count) || count < 0;
    })
  )
    throw new Error("Invalid build compatibility report");
  const matched = counts.get("equal");
  const judged = matched + counts.get("subrosa") + counts.get("boundary") + counts.get("timeout");
  const selected =
    judged + counts.get("cargo") + counts.get("prerequisite") + counts.get("No result");
  if (!judged) throw new Error("No judged builds in compatibility report");
  return { revision: revision[1], matched, judged, selected };
}

function retainedWorktrees(markdown) {
  const results = [];
  let host;
  for (const node of parser.parse(markdown).children) {
    if (node.type === "heading" && node.depth === 2) {
      const title = toString(node);
      host = title === "macOS Arm64" || title === "Linux Arm64" ? title : undefined;
    }
    if (!host || node.type !== "table") continue;
    const rows = node.children.map((row) => row.children.map((cell) => toString(cell)));
    const timings = (measurement, tool) => {
      const row = rows.find(([name, against]) => name === measurement && against === tool);
      if (!row) return;
      const ms = row[3]?.split(" / ").map((value) => Math.round(Number(value) * 1000));
      const pairs = Number(row[2]);
      if (
        ms?.length !== 2 ||
        ms.some((value) => !Number.isFinite(value) || value <= 0) ||
        !Number.isSafeInteger(pairs) ||
        pairs < 5
      )
        return;
      return { pairs, baseline: ms[0], subrosa: ms[1], row };
    };
    const cargo = timings("ripgrep worktree 2 build", "cargo");
    const sccache = timings("ripgrep worktree 2 build", "cargo+sccache");
    const firstEdit = timings("ripgrep worktree 2, first edit in a new worktree", "cargo");
    const resources = ({ row }) => {
      const readings = { cargo: {}, subrosa: {} };
      for (const [index, metric, scale] of [
        [4, "cpuMs", 1000],
        [5, "memoryMiB", 1],
        [6, "writesMiB", 1],
      ]) {
        const values = row[index]?.split(" / ");
        if (values?.length !== 2 || !values.every((value) => /^\d+(?:\.\d+)?$/.test(value)))
          continue;
        [readings.cargo[metric], readings.subrosa[metric]] = values.map(
          (value) => +(Number(value) * scale).toFixed(3),
        );
      }
      return readings;
    };
    if (cargo && sccache && cargo.pairs === sccache.pairs && cargo.subrosa === sccache.subrosa) {
      results.push({
        host,
        pairs: cargo.pairs,
        mediansMs: { subrosa: cargo.subrosa, cargo: cargo.baseline, sccache: sccache.baseline },
        firstEdit: firstEdit ? { cargo: firstEdit.baseline, subrosa: firstEdit.subrosa } : null,
        cpuMs: Math.round(Number(cargo.row[4]?.split(" / ")[1]) * 1000) || null,
        memoryMiB: Number(cargo.row[5]?.split(" / ")[1]) || null,
        resources: resources(cargo),
        ...(firstEdit?.pairs === cargo.pairs && { editResources: resources(firstEdit) }),
      });
      host = undefined;
    }
  }
  return results;
}

export function benchmarkReport(
  markdown,
  resolution,
  distribution,
  compatibility,
  supplemental = "",
  hero = [],
) {
  const revision = /Daily workflow revision `([a-f0-9]{40})` on ([^\n]+?) UTC\./.exec(markdown);
  if (!revision) throw new Error("Missing daily benchmark revision or date");
  const platforms = [];
  let machines = [];
  let platform;
  for (const node of parser.parse(markdown).children) {
    if (node.type === "heading" && node.depth === 2) {
      const name = toString(node);
      platform = hosts.includes(name) ? { name, samples: [], disk: [] } : undefined;
      if (platform) platforms.push(platform);
    }
    if (node.type !== "table") continue;
    const [header, ...rows] = node.children.map((row) =>
      row.children.map((cell) => toString(cell)),
    );
    if (JSON.stringify(header) === JSON.stringify(hardware)) {
      if (rows.length !== hosts.length || rows.some((row) => row.length !== hardware.length))
        throw new Error("Expected hardware details for the four measured hosts");
      machines = rows;
      continue;
    }
    if (!platform) continue;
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
  return {
    revision: revision[1],
    date: revision[2],
    machines,
    platforms,
    resolution: resolutionReport(resolution),
    compatibility: compatibilityReport(compatibility),
    distribution: distributionReport(distribution),
    hero,
    retainedWorktrees: retainedWorktrees(supplemental),
  };
}

export function reportPath(markdown) {
  return /\[Machine-readable report\]\((raw\/v\d+\.\d+(?:\.\d+)?\/report\.json)\)/.exec(
    markdown,
  )?.[1];
}

export const save = (file, value) => writeFile(file, JSON.stringify(value, null, 2) + "\n");

if (import.meta.main) {
  if (process.argv.length !== 3) throw new Error("Pass the path to benchmarks/README.md");
  const markdown = await readFile(process.argv[2], "utf8");
  const source = reportPath(markdown);
  if (source) {
    const report = JSON.parse(await readFile(join(dirname(process.argv[2]), source), "utf8"));
    if (!report.tag || !/^[0-9a-f]{40}$/.test(report.revision))
      throw new Error("Missing benchmark release identity");
    await save("content/benchmark-report.json", report);
  } else
    await save(
      "content/benchmark-report.json",
      benchmarkReport(
        markdown,
        await readFile(join(dirname(process.argv[2]), "resolution/README.md"), "utf8"),
        await readFile(join(dirname(process.argv[2]), "release/README.md"), "utf8"),
        await readFile(join(dirname(process.argv[2]), "compatibility/README.md"), "utf8"),
        await readFile(join(dirname(process.argv[2]), "additional/README.md"), "utf8").catch(
          (error) => {
            if (error.code === "ENOENT") return "";
            throw error;
          },
        ),
      ),
    );
}
