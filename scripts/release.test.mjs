import { renderGuide } from "./sync-guides.mjs";
import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import bunWorkspace from "../content/bun-workspace.json";
import { publishedRelease } from "./sync-release.mjs";
import {
  benchmarkProjectRevisions,
  qualifiedHeroBenchmarks,
} from "../src/lib/hero-benchmark-results.ts";

test("the Bun chart uses named observations from its Cargo controls and migration record", async () => {
  const { caseNames, trial, roundTrip } = bunWorkspace;
  async function readEvidence(path) {
    const file = Bun.file(new URL(`../public${path}`, import.meta.url));
    return gunzipSync(await file.arrayBuffer());
  }
  const raw = await readEvidence(roundTrip.evidence);
  expect(createHash("sha256").update(raw).digest("hex")).toBe(roundTrip.sourceSha256);
  const archive = JSON.parse(raw.toString());
  const events = JSON.parse((await readEvidence(trial.evidence)).toString());
  expect(caseNames).toEqual(archive.cargo_tests_original.map(([name]) => name).sort());
  expect(trial.phases.cold.marks).toBe(trial.cargo.original);
  expect(trial.phases.codecEdit.marks).toBe(trial.cargo.codecEdit);
  for (const [name, marks] of Object.entries(trial.cargo)) {
    const outcomes = new Map(
      events.cargo[name]
        .filter((r) => r.type === "test" && r.event !== "started")
        .map((r) => [r.name, r.event]),
    );
    expect(caseNames.map((test) => ({ ok: "P", failed: "F" })[outcomes.get(test)]).join("")).toBe(
      marks,
    );
  }
  for (const [name, phase] of Object.entries(trial.phases)) {
    const cases = new Map(
      events.subrosa[name].filter((r) => r.type === "case").map((r) => [r.name, r]),
    );
    const marks = caseNames
      .map((test) => {
        const record = cases.get(test);
        if (record.outcome === "passed") return record.reused === null ? "P" : "R";
        return { failed: "F", filtered: "-" }[record.outcome];
      })
      .join("");
    expect(phase.marks).toBe(marks);
    expect(phase.marks).toMatch(/^[PRF-]+$/);
    expect(phase.marks.length).toBe(caseNames.length);
    expect(phase.executed).toBe(
      [...phase.marks].filter((mark) => mark === "P" || mark === "F").length,
    );
    expect(phase.reused).toBe([...phase.marks].filter((mark) => mark === "R").length);
    expect(phase.passed + phase.failed + phase.filtered).toBe(caseNames.length);
  }
  const failedCase = caseNames.indexOf(trial.edits.codec.case);
  expect(trial.phases.codecEdit.marks[failedCase]).toBe("F");
  expect(trial.phases.fixFailedOnly.marks[failedCase]).toBe("P");
  expect(roundTrip.codecPasses.exportedCargo).toBe(
    archive.cargo_tests_exported.filter(([, outcome]) => outcome === "ok").length,
  );
  expect(roundTrip.members).toBe(archive.workspace_members);
  expect(roundTrip.lockExportedSha256).toBe(archive["cargo_lock_sha256_bun"]);
});

const tag = "subrosa-v0.1.0";
const revision = "1".repeat(40);
const archives = [
  "subrosa-x86_64-unknown-linux-gnu.tar.gz",
  "subrosa-aarch64-unknown-linux-gnu.tar.gz",
  "subrosa-aarch64-apple-darwin.tar.gz",
  "subrosa-x86_64-pc-windows-msvc.zip",
  "subrosa-x86_64-unknown-linux-musl.tar.gz",
  "subrosa-aarch64-unknown-linux-musl.tar.gz",
];
const paths = [
  "docs/guides/install.md",
  "docs/guides/README.md",
  "docs/guides/reference/support.md",
  ...["", "bun/", "release/", "compatibility/", "resolution/"].map(
    (dir) => `benchmarks/${dir}README.md`,
  ),
];
const assets = [
  "install.ps1",
  "install.sh",
  "sha256.sum",
  ...archives.flatMap((name) => [name, name + ".sha256.sig", name + ".sha256"]),
].map((name) => ({ name, size: 120, state: "uploaded" }));
const published = {
  tag_name: tag,
  draft: false,
  prerelease: false,
  published_at: "2026-12-08T00:00:00Z",
  assets,
};
const tables = [
  "| Workflow | Measurement | Comparison tool | Pairs | Wall (s) | CPU (s) | Peak memory (MiB) | Device writes (MiB) |",
  "|---|---|---|---|---|---|---|---|",
  "| check | cold | cargo | 1 | 2 / 1 | 5 / 3 | 6 / 4 | 8 / 7 |",
  "",
  "| Worktree disk use | Comparison tool | Logical size (MiB) | Allocated size (MiB) |",
  "|---|---|---|---|",
  "| worktree | cargo | 1 / 2 | 3 / 4 |",
].join("\n");
const markdown =
  `Daily workflow revision \`${"2".repeat(40)}\` on December 7, 2026 UTC.\n\n` +
  ["macOS Arm64", "Linux x64", "Linux Arm64", "Windows x64"]
    .map((host) => `## ${host}\n\n${tables}`)
    .join("\n\n");
const resolution = [
  `Subrosa \`${"3".repeat(40)}\` and Cargo read crates.io index \`${"4".repeat(40)}\`.`,
  "",
  "| Measure | Numerator / denominator |",
  "| --- | --- |",
  "| Selected crates with a result | 1,000 / 1,000 (100.00%) |",
  "| Subrosa resolved among completed comparisons | 980 / 1,000 (98.00%) |",
  "| Cargo resolved among completed comparisons | 981 / 1,000 (98.10%) |",
  "| Subrosa resolved where Cargo resolved | 979 / 981 (99.80%) |",
  "| Exact package versions, features, and bindings among joint successes | 800 / 979 (81.72%) |",
].join("\n");

const distribution = [
  `The four native hosts built the distribution archives at revision \`${"5".repeat(40)}\`.`,
  "",
  "| Platform | Subrosa executable | Cargo executable | Difference | Subrosa download |",
  "| --- | --- | --- | --- | --- |",
  ...["macOS Arm64", "Linux x64", "Linux Arm64", "Windows x64"].map(
    (host) => `| ${host} | 20 MiB | 30 MiB | -33.3% | 10 MiB |`,
  ),
].join("\n");

const compatibility = [
  `Linux x64 measured Subrosa \`${"6".repeat(40)}\`.`,
  "",
  "| Result | Crates |",
  "| --- | --- |",
  "| `equal` | 854 |",
  "| `subrosa` | 10 |",
  "| `boundary` | 1 |",
  "| `timeout` | 2 |",
  "| `cargo` | 126 |",
  "| `prerequisite` | 6 |",
  "| No result | 1 |",
].join("\n");

function requests(latest, revisionForTag = revision, sourcePaths = paths, docs) {
  const tag = latest.tag_name;
  const root = "https://api.github.com/repos/rebasedinc/subrosa";
  const revisionForTagSource = docs?.revision ?? revisionForTag;
  const responses = new Map([
    [root + "/releases/latest", Response.json(latest)],
    [root + "/commits/" + tag, Response.json({ sha: revisionForTag })],
    [
      root + "/commits/" + tag + "-docs",
      docs ? Response.json({ sha: docs.revision }) : new Response(null, { status: 422 }),
    ],
    ...(docs
      ? [
          [
            `${root}/compare/${revisionForTag}...${docs.revision}`,
            Response.json({ status: docs.status ?? "ahead" }),
          ],
        ]
      : []),
    [
      root + "/git/trees/" + revisionForTagSource + "?recursive=1",
      Response.json({
        tree: sourcePaths.map((path) => ({ type: "blob", path })),
        truncated: false,
      }),
    ],
    [
      `https://raw.githubusercontent.com/rebasedinc/subrosa/${revisionForTagSource}/benchmarks/README.md`,
      new Response(markdown),
    ],
    [
      `https://raw.githubusercontent.com/rebasedinc/subrosa/${revisionForTagSource}/benchmarks/resolution/README.md`,
      new Response(resolution),
    ],
    [
      `https://raw.githubusercontent.com/rebasedinc/subrosa/${revisionForTagSource}/benchmarks/release/README.md`,
      new Response(distribution),
    ],
    [
      `https://raw.githubusercontent.com/rebasedinc/subrosa/${revisionForTagSource}/benchmarks/compatibility/README.md`,
      new Response(compatibility),
    ],
  ]);
  return (url) => {
    const response = responses.get(url);
    if (!response) throw new Error("Unexpected URL: " + url);
    return Promise.resolve(response);
  };
}

test("a private repository or an unpublished release leaves installation pending", async () => {
  expect(
    await publishedRelease(() => Promise.resolve(new Response(null, { status: 404 }))),
  ).toEqual({ release: { tag: "", revision: "", guides: [] } });
});

test.each(archives)(
  "a missing signature for %s blocks the website release update",
  async (archive) => {
    const incomplete = {
      ...published,
      assets: assets.filter((asset) => asset.name !== archive + ".sha256.sig"),
    };
    await expect(publishedRelease(requests(incomplete))).rejects.toThrow(archive + ".sha256.sig");
  },
);

test("a GitHub outage fails the update without reporting a missing release", async () => {
  await expect(
    publishedRelease(() => Promise.resolve(new Response(null, { status: 503 }))),
  ).rejects.toThrow("503");
});

test("a published release links its own guides and preserves the benchmark revision and paired measurements", async () => {
  const result = await publishedRelease(requests(published));
  expect(result.release).toEqual({
    tag,
    revision,
    guides: ["docs/guides/README.md", "docs/guides/install.md", "docs/guides/reference/support.md"],
  });
  expect(result.benchmarks.revision).toBe("2".repeat(40));
  expect(result.benchmarks.platforms.map((platform) => platform.name)).toEqual([
    "macOS Arm64",
    "Linux x64",
    "Linux Arm64",
    "Windows x64",
  ]);
  expect(result.benchmarks.platforms[0].samples).toEqual([
    ["check", "cold", "cargo", "1", "2 / 1", "5 / 3", "6 / 4", "8 / 7"],
  ]);
  expect(result.benchmarks.platforms[0].disk).toEqual([["worktree", "cargo", "1 / 2", "3 / 4"]]);
  expect(result.benchmarks.resolution.exact).toEqual({ count: 800, total: 979 });
  expect(result.benchmarks.compatibility).toEqual({
    revision: "6".repeat(40),
    matched: 854,
    judged: 867,
    selected: 1000,
  });
  expect(result.benchmarks.distribution.sizes[0]).toEqual({
    name: "macOS Arm64",
    subrosa: 20,
    cargo: 30,
    download: 10,
  });
});

test("a docs tag supplies the guides and reports written after the frozen release commit", async () => {
  const docs = { revision: "7".repeat(40) };
  const later = [...paths, "docs/guides/concepts/store.md"];
  const result = await publishedRelease(requests(published, revision, later, docs));
  expect(result.release.revision).toBe(revision);
  expect(result.release.docs).toEqual({ tag: tag + "-docs", revision: docs.revision });
  expect(result.release.guides).toContain("docs/guides/concepts/store.md");
  expect(result.benchmarks.revision).toBe("2".repeat(40));
});

test("a docs tag that does not contain the release commit blocks the update", async () => {
  const docs = { revision: "8".repeat(40), status: "diverged" };
  await expect(publishedRelease(requests(published, revision, paths, docs))).rejects.toThrow(
    "must be the release commit or a later commit that contains it",
  );
});

// Publishing the frozen tag must keep the results collected with its verified executables.
test("v0.1 publication preserves the reviewed measurements and the Windows coverage gap", async () => {
  const { default: reviewed } = await import("../public/benchmark-evidence/v0.1/report.json");
  const { benchmarks } = await publishedRelease(requests(published, reviewed.revision));
  expect(benchmarks.tag).toBe(published.tag_name);
  const mac = benchmarks.platforms.find((host) => host.name === "macOS Arm64");
  expect(mac.samples.find((row) => row[1] === "semver cold build, dev")[4]).toBe(
    "1.257445 / 0.736401",
  );
  expect(benchmarks.platforms.find((host) => host.name === "Windows x64").samples).toEqual([]);
});

// A version edit after measurement must preserve the actual timings and the two distinct revisions.
test("release sync reads the linked candidate report and rejects unrelated measurements", async () => {
  const tag = "subrosa-v0.2.0";
  const measured = "4".repeat(40);
  const path = "raw/v0.2/report.json";
  const report = {
    tag,
    version: "v0.2",
    revision: measured,
    platforms: [
      {
        name: "Windows x64",
        samples: [["check", "cold", "cargo", "1", "6.360 / 7.093", "2 / 3", "4 / 5", "slower"]],
      },
    ],
  };
  const run = (status, data = report) => {
    const fallback = requests({ ...published, tag_name: tag }, revision, [
      ...paths,
      "benchmarks/" + path,
    ]);
    return publishedRelease(async (url) => {
      if (url.endsWith(`/${revision}/benchmarks/README.md`))
        return new Response(`[Machine-readable report](${path})`);
      if (url.endsWith(`/${revision}/benchmarks/${path}`)) return Response.json(data);
      if (url.endsWith(`/compare/${measured}...${revision}`)) return Response.json({ status });
      return fallback(url);
    });
  };
  const result = await run("ahead");
  expect(result.release.revision).toBe(revision);
  expect(result.benchmarks).toEqual({ ...report, hero: [] });
  await expect(run("diverged")).rejects.toThrow("release history");
  await expect(run("ahead", { ...report, tag: "subrosa-v0.1.0" })).rejects.toThrow("identity");
});

// Qualification uses the measured commit even when the release has only its signed distribution files.
test("the 21 release assets and exact-commit campaign records qualify independently", async () => {
  await expect(
    publishedRelease(
      requests({
        ...published,
        assets: [...assets, { name: "hero.json", size: 120, state: "uploaded" }],
      }),
    ),
  ).rejects.toThrow("Expected exactly 21 release assets");
  const { default: campaign } = await import("../content/benchmark-campaign.json");
  const measured = "bef88a072011b0f68437be352de137a26a55a973";
  const result = await publishedRelease(
    requests(published, measured, [...paths, "benchmarks/hero/README.md"]),
  );
  expect(
    result.benchmarks.hero.map(({ workflow, platform }) => [workflow, platform]).sort(),
  ).toEqual(
    ["linux-x64", "linux-arm64", "macos-arm64", "windows-x64"]
      .flatMap((platform) => ["parallel", "worktrees"].map((workflow) => [workflow, platform]))
      .sort(),
  );
  expect(result.benchmarks.hero).toEqual(
    campaign.runs.filter((run) => run.subrosaRevision === measured),
  );
  expect((await publishedRelease(requests(published))).benchmarks.hero).toEqual([]);
  const earlier = campaign.runs.find(
    (run) => run.workflow === "worktrees" && Object.keys(run.mediansMs).length === 4,
  );
  const legacy = await publishedRelease(
    requests(published, earlier.subrosaRevision, [...paths, "benchmarks/hero/README.md"]),
  );
  expect(legacy.benchmarks.hero).toEqual([]);
});

test("released guides preserve command examples and link to the reviewed source revision", () => {
  const { body } = renderGuide(
    "# Migration\n\n[Install](install.md) · [Source](../../Cargo.toml) · [CI](ci.md#try-ci) · [Build](reference/commands.md#sr-build) · [Code](reference/codes.md#sr0003-missing-option-value)\n\n```sh\nsr import --check\n```\n",
    "migrate.md",
    revision,
    new Set(
      ["install.md", "migrate.md", "ci.md", "reference/commands.md", "reference/codes.md"].map(
        (name) => "docs/guides/" + name,
      ),
    ),
  );
  expect(body).toContain("](/docs/install)");
  expect(body).toContain("](/docs/reference/guides/ci#try-ci)");
  expect(body).toContain("](/docs/reference/commands/sr-build)");
  expect(body).toContain("](/docs/reference/codes/sr0003)");
  expect(body).toContain(`https://github.com/rebasedinc/subrosa/blob/${revision}/Cargo.toml`);
  expect(body).toContain("```sh\nsr import --check\n```");
});

test("hero results require the pinned project, signed release, and each qualified comparison", () => {
  const run = {
    workflow: "worktrees",
    platform: "linux-arm64",
    projectRevision: benchmarkProjectRevisions.worktrees,
    subrosaRevision: revision,
    trials: 1,
    verified: true,
    reproduce: "benches/README.md#quick-daily-benchmarks",
    mediansMs: { subrosa: 60, cargo: 5480, sccache: 3900, kache: 3000, mbx: 2000, mitts: 70 },
    supporting: { cpuMs: 47, memoryMiB: 3.2, firstEditMs: 1610 },
  };
  expect(qualifiedHeroBenchmarks([run], revision)).toEqual([run]);
  expect(() => qualifiedHeroBenchmarks([{ ...run, trials: 0 }], revision)).toThrow("Invalid hero");
  expect(() =>
    qualifiedHeroBenchmarks([{ ...run, raw: { invalid: ["subrosa"] } }], revision),
  ).toThrow("Invalid comparison checks");
  const legacy = { ...run, mediansMs: { subrosa: 60, cargo: 5480, sccache: 3900, kache: 3000 } };
  expect(() => qualifiedHeroBenchmarks([legacy], revision)).toThrow("Expected one positive median");
  expect(qualifiedHeroBenchmarks([legacy], revision, true)).toEqual([legacy]);
  expect(() => qualifiedHeroBenchmarks([run, run], revision)).toThrow("Invalid hero benchmark");
  expect(() => qualifiedHeroBenchmarks([run], "2".repeat(40))).toThrow("Invalid hero benchmark");
  expect(() => qualifiedHeroBenchmarks([{ ...run, verified: false }], revision)).toThrow(
    "Invalid hero benchmark",
  );
  expect(() =>
    qualifiedHeroBenchmarks([{ ...run, mediansMs: { ...run.mediansMs, kache: 0 } }], revision),
  ).toThrow("Expected one positive median for each setup");
  expect(() =>
    qualifiedHeroBenchmarks([{ ...run, supporting: { testsReused: 10 } }], revision),
  ).toThrow("Invalid supporting metrics");
});

test("a recorded fast time cannot qualify a failed comparator", async () => {
  const { excludedSetups } = await import("../src/lib/hero-benchmark-results.ts");
  const { default: archive } = await import("../content/benchmark-campaign.json");
  const parallel = archive.runs.find(
    (run) => run.workflow === "parallel" && run.platform === "linux-x64",
  );
  const checked = qualifiedHeroBenchmarks([parallel], parallel.subrosaRevision, true)[0];
  expect(checked.mediansMs["cargo-shared"]).toBeLessThan(checked.mediansMs.subrosa);
  expect(excludedSetups(checked)).toEqual(["cargo-shared"]);
  const { raw, ...summary } = checked;
  expect(excludedSetups(summary)).toBeUndefined();
  expect(excludedSetups({ ...summary, invalid: raw.invalid })).toEqual(["cargo-shared"]);
  expect(excludedSetups({ ...summary, invalid: [] })).toEqual([]);
  expect(() =>
    qualifiedHeroBenchmarks([{ ...summary, invalid: ["subrosa"] }], parallel.subrosaRevision),
  ).toThrow("Invalid comparison checks");
});
