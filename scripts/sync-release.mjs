import { readFile } from "node:fs/promises";
import reviewed from "../content/benchmark-report.json";
import campaign from "../content/benchmark-campaign.json";
import { benchmarkMatrix, qualifiedHeroBenchmarks } from "../src/lib/hero-benchmark-results.ts";
import { benchmarkReport, save } from "./release-data.mjs";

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
  const base = `https://raw.githubusercontent.com/${repository}/${revision}/benchmarks`;
  const [tree, markdown, resolution, distribution, compatibility] = await Promise.all([
    read(`${api}/git/trees/${revision}?recursive=1`).then((result) => result.json()),
    read(`${base}/README.md`).then((result) => result.text()),
    read(`${base}/resolution/README.md`).then((result) => result.text()),
    read(`${base}/release/README.md`).then((result) => result.text()),
    read(`${base}/compatibility/README.md`).then((result) => result.text()),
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
  const supplemental = paths.has("benchmarks/additional/README.md")
    ? await read(`${base}/additional/README.md`).then((result) => result.text())
    : "";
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
  return {
    release: { tag, revision, guides },
    benchmarks:
      reviewed.tag === tag && reviewed.revision === revision
        ? { ...reviewed, hero: qualified }
        : benchmarkReport(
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
