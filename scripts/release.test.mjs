import { guideBody } from "./sync-guides.mjs";
import { expect, test } from "bun:test";
import { publishedRelease } from "./sync-release.mjs";

const tag = "subrosa-v0.1.0";
const revision = "1".repeat(40);
const archives = [
  "subrosa-x86_64-unknown-linux-gnu.tar.gz",
  "subrosa-aarch64-unknown-linux-gnu.tar.gz",
  "subrosa-aarch64-apple-darwin.tar.gz",
  "subrosa-x86_64-pc-windows-msvc.zip",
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

function requests(latest) {
  const root = "https://api.github.com/repos/rebasedinc/subrosa";
  const responses = new Map([
    [root + "/releases/latest", Response.json(latest)],
    [root + "/commits/" + tag, Response.json({ sha: revision })],
    [
      root + "/git/trees/" + revision + "?recursive=1",
      Response.json({ tree: paths.map((path) => ({ type: "blob", path })), truncated: false }),
    ],
    [
      `https://raw.githubusercontent.com/rebasedinc/subrosa/${revision}/benchmarks/README.md`,
      new Response(markdown),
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

test("one missing platform signature blocks the website release update", async () => {
  const incomplete = {
    ...published,
    assets: assets.filter((asset) => asset.name !== archives[3] + ".sha256.sig"),
  };
  await expect(publishedRelease(requests(incomplete))).rejects.toThrow(archives[3] + ".sha256.sig");
});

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
});

test("released guides preserve command examples and link to the reviewed source revision", () => {
  const body = guideBody(
    "# Migration\n\n[Install](install.md) · [Source](../../Cargo.toml)\n\n```sh\nsr import --check\n```\n",
    "migrate.md",
    revision,
  );
  expect(body).toContain("](/docs/install)");
  expect(body).toContain(`https://github.com/rebasedinc/subrosa/blob/${revision}/Cargo.toml`);
  expect(body).toContain("```sh\nsr import --check\n```");
});
