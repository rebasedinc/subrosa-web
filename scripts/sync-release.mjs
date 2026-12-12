import { readFile } from "node:fs/promises";
import reviewed from "../public/benchmark-evidence/v0.1/report.json";
import campaign from "../content/benchmark-campaign.json";
import { benchmarkMatrix, qualifiedHeroBenchmarks } from "../src/lib/hero-benchmark-results.ts";
import { benchmarkReport, reportPath, save } from "./release-data.mjs";

const repository = "rebasedinc/subrosa";
const api = `https://api.github.com/repos/${repository}`;
const targets = [
  "aarch64-apple-darwin.tar.gz",
  "aarch64-unknown-linux-gnu.tar.gz",
  "x86_64-unknown-linux-gnu.tar.gz",
  "aarch64-unknown-linux-musl.tar.gz",
  "x86_64-unknown-linux-musl.tar.gz",
  "x86_64-pc-windows-msvc.zip",
];
const reports = [
  "README.md",
  "compatibility/README.md",
  "resolution/README.md",
  "bun/README.md",
  "release/README.md",
];
const empty = { tag: "", revision: "", guides: [] };

/** The documentation commit of a release, from its `<release>-docs` tag, or undefined without one. */
async function releaseDocs(get, read, tag, revision) {
  const name = `${tag}-docs`;
  const found = await get(`${api}/commits/${name}`);
  // GitHub answers 404 or 422 for a ref that does not exist.
  if (found.status === 404 || found.status === 422) return;
  if (!found.ok) throw new Error(`GitHub ${name} lookup returned ${found.status}`);
  const { sha } = await found.json();
  if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error(`Missing commit of ${name}`);
  const { status } = await (await read(`${api}/compare/${revision}...${sha}`)).json();
  if (status !== "ahead" && status !== "identical")
    throw new Error(`${name} must be the release commit or a later commit that contains it`);
  return { tag: name, revision: sha };
}

export async function publishedRelease(request = fetch) {
  // Anonymous requests give the website the same view as a first-time user.
  const get = (url) => request(url, { signal: AbortSignal.timeout(20000) });
  const latest = await get(`${api}/releases/latest`);
  if (latest.status === 404) return { release: empty };
  if (!latest.ok) throw new Error(`GitHub latest release returned ${latest.status}`);
  const { tag_name: tag, draft, prerelease, assets, published_at: published } = await latest.json();
  if (draft || prerelease || !published || !/^subrosa-v\d+\.\d+\.\d+$/.test(tag))
    throw new Error("Expected a published, stable Subrosa version");
  const uploaded = assets.filter((asset) => asset.state === "uploaded" && asset.size > 0);
  const files = new Set(uploaded.map((asset) => asset.name));
  const required = [
    "install.sh",
    "install.ps1",
    "sha256.sum",
    ...targets.flatMap((target) => {
      const archive = `subrosa-${target}`;
      return [archive, archive + ".sha256", archive + ".sha256.sig"];
    }),
  ];
  for (const file of required)
    if (!files.has(file)) throw new Error(`Missing release asset: ${file}`);

  if (assets.length !== required.length)
    throw new Error(`Expected exactly ${required.length} release assets`);

  async function read(url) {
    const response = await get(url);
    if (!response.ok) throw new Error(`${url} returned ${response.status}`);
    return response;
  }
  const commit = await (await read(`${api}/commits/${tag}`)).json();
  const revision = commit.sha;
  if (!/^[a-f0-9]{40}$/.test(revision)) throw new Error("Missing release commit");
  // The executable is frozen at the release commit, so its guides and benchmark reports are often written after
  // it. The tag `<release>-docs` marks the later commit whose documentation an editor checked against this
  // release. Without that tag, the documentation comes from the release commit.
  const docs = await releaseDocs(get, read, tag, revision);
  const source = docs?.revision ?? revision;
  const base = `https://raw.githubusercontent.com/${repository}/${source}/benchmarks`;
  const text = async (name) => (await read(`${base}/${name}`)).text();
  const [tree, markdown] = await Promise.all([
    read(`${api}/git/trees/${source}?recursive=1`).then((result) => result.json()),
    text("README.md"),
  ]);
  if (tree.truncated) throw new Error("Incomplete release source tree");
  const paths = new Set(
    tree.tree.filter((entry) => entry.type === "blob").map((entry) => entry.path),
  );
  for (const path of [
    "docs/guides/README.md",
    "docs/guides/install.md",
    ...reports.map((name) => "benchmarks/" + name),
  ])
    if (!paths.has(path)) throw new Error(`Missing release source: ${path}`);
  const guides = [...paths]
    .filter((path) => /^docs\/guides\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.md$/.test(path))
    .sort();
  const measured = qualifiedHeroBenchmarks(
    campaign.runs.filter((run) => run.subrosaRevision === revision),
    revision,
    true,
  );
  // Older records can omit a comparison that the release now requires.
  const qualified = measured.filter(
    (run) => Object.keys(run.mediansMs).length === benchmarkMatrix[run.workflow].length,
  );
  for (const { reproduce } of qualified) {
    if (!paths.has(reproduce.split("#")[0]))
      throw new Error(`Missing benchmark instructions: ${reproduce}`);
  }
  const release = docs ? { tag, revision, guides, docs } : { tag, revision, guides };
  const path = reportPath(markdown);
  if (path) {
    const report = await (await read(`${base}/${path}`)).json();
    if (
      report.tag !== tag ||
      !/^[a-f0-9]{40}$/.test(report.revision) ||
      path !== `raw/${report.version}/report.json`
    )
      throw new Error("Mismatched benchmark release identity");
    // A benchmark can predate the final version edit. Keep both revisions.
    if (report.revision !== revision) {
      const comparison = await read(`${api}/compare/${report.revision}...${revision}`);
      if ((await comparison.json()).status !== "ahead")
        throw new Error("The measured commit must belong to the release history");
    }
    return { release, benchmarks: { ...report, hero: qualified } };
  }
  if (reviewed.tag === tag && reviewed.revision === revision)
    return { release, benchmarks: { ...reviewed, hero: qualified } };
  const [resolution, distribution, compatibility, supplemental] = await Promise.all([
    text("resolution/README.md"),
    text("release/README.md"),
    text("compatibility/README.md"),
    paths.has("benchmarks/additional/README.md") ? text("additional/README.md") : "",
  ]);
  return {
    release,
    benchmarks: benchmarkReport(
      markdown,
      resolution,
      distribution,
      compatibility,
      supplemental,
      qualified,
    ),
  };
}

if (import.meta.main) {
  const { release, benchmarks } = await publishedRelease();
  const previous = JSON.parse(await readFile("content/release.json", "utf8"));
  if (previous.tag && !release.tag)
    throw new Error("The previously published release is unavailable");
  if (benchmarks) await save("content/benchmark-report.json", benchmarks);
  await save("content/release.json", release);
  console.log(release.tag || "Waiting for the first public Subrosa release");
}
