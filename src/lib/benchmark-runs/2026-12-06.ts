import type { BenchmarkRun } from "@/lib/benchmark-runs/types";
import { site } from "@/lib/site";

const evidenceRevision = "df72a7c05ae0ea106bef9d2433dfc27df69a82a0";
const archivedEvidence = "/benchmark-evidence/2026-12-06";

// The December 6 report includes retained samples and new candidate runs.
const workflowHosts: BenchmarkRun["workflowHosts"] = [
  {
    host: "macOS (Apple Silicon)",
    slug: "macos-arm64",
    concurrent: {
      cargoMs: 23507,
      subrosaMs: 7281,
      pairs: 3,
      ratio: 3.23,
      revision: "3105a1514d5fd9afb15c5b4f0cf5f82b114fe0d2",
      command: "cargo xtask lab agents --runs 3 --clients 5 ripgrep",
      evidence: `${archivedEvidence}/macos-arm64-concurrent.json`,
      ratioRange: [2.82, 3.72],
    },
    secondWorktree: {
      cargoMs: 4850,
      subrosaMs: 84,
      pairs: 5,
      ratio: 56.12,
      revision: "3105a1514d5fd9afb15c5b4f0cf5f82b114fe0d2",
      command: "cargo xtask lab worktree --runs 5",
      evidence: `${archivedEvidence}/macos-arm64-second-worktree.json`,
      ratioRange: [50.76, 67.19],
    },
    firstEdit: {
      cargoMs: 733,
      subrosaMs: 1374,
      pairs: 5,
      ratio: 0.53,
      revision: "3105a1514d5fd9afb15c5b4f0cf5f82b114fe0d2",
      command: "cargo xtask lab worktree --runs 5",
      evidence: `${archivedEvidence}/macos-arm64-first-edit.json`,
      ratioRange: [0.47, 0.53],
    },
  },
  {
    host: "Linux x64",
    slug: "linux-x64",
    concurrent: {
      cargoMs: 24032,
      subrosaMs: 6015,
      pairs: 1,
      ratio: 4.0,
      revision: "7ebe0391ee4cdfd623be69e9ae77f80d0302060b",
      command: "cargo xtask lab quick agents",
      evidence: `${archivedEvidence}/linux-x64-concurrent.json`,
    },
    secondWorktree: {
      cargoMs: 5922,
      subrosaMs: 55,
      pairs: 5,
      ratio: 106.35,
      revision: "f495f6a55e816ab62921d1acd643713a40a36dd0",
      command: "cargo xtask lab worktree --runs 5",
      evidence: `${archivedEvidence}/linux-x64-second-worktree.json`,
      ratioRange: [95.52, 122.48],
    },
    firstEdit: {
      cargoMs: 402,
      subrosaMs: 1409,
      pairs: 5,
      ratio: 0.29,
      revision: "f495f6a55e816ab62921d1acd643713a40a36dd0",
      command: "cargo xtask lab worktree --runs 5",
      evidence: `${archivedEvidence}/linux-x64-first-edit.json`,
      ratioRange: [0.28, 0.29],
    },
  },
  {
    host: "Linux ARM64",
    slug: "linux-arm64",
    concurrent: {
      cargoMs: 23957,
      subrosaMs: 6181,
      pairs: 1,
      ratio: 3.88,
      revision: "7ebe0391ee4cdfd623be69e9ae77f80d0302060b",
      command: "cargo xtask lab quick agents",
      evidence: `${archivedEvidence}/linux-arm64-concurrent.json`,
    },
    secondWorktree: {
      cargoMs: 6434,
      subrosaMs: 54,
      pairs: 1,
      ratio: 119.89,
      revision: "7ebe0391ee4cdfd623be69e9ae77f80d0302060b",
      command: "cargo xtask lab quick worktree",
      evidence: `${archivedEvidence}/linux-arm64-second-worktree.json`,
    },
    firstEdit: {
      cargoMs: 1010,
      subrosaMs: 1621,
      pairs: 1,
      ratio: 0.62,
      revision: "7ebe0391ee4cdfd623be69e9ae77f80d0302060b",
      command: "cargo xtask lab quick worktree",
      evidence: `${archivedEvidence}/linux-arm64-first-edit.json`,
    },
  },
  {
    host: "Windows x64",
    slug: "windows-x64",
    concurrent: {
      cargoMs: 83859,
      subrosaMs: 20170,
      pairs: 1,
      ratio: 4.16,
      revision: "7ebe0391ee4cdfd623be69e9ae77f80d0302060b",
      command: "cargo xtask lab quick agents",
      evidence: `${archivedEvidence}/windows-x64-concurrent.json`,
    },
    secondWorktree: {
      cargoMs: 18574,
      subrosaMs: 921,
      pairs: 1,
      ratio: 20.17,
      revision: "7ebe0391ee4cdfd623be69e9ae77f80d0302060b",
      command: "cargo xtask lab quick worktree",
      evidence: `${archivedEvidence}/windows-x64-second-worktree.json`,
    },
    firstEdit: {
      cargoMs: 1377,
      subrosaMs: 2978,
      pairs: 1,
      ratio: 0.46,
      revision: "7ebe0391ee4cdfd623be69e9ae77f80d0302060b",
      command: "cargo xtask lab quick worktree",
      evidence: `${archivedEvidence}/windows-x64-first-edit.json`,
    },
  },
];

const docsRebuildRuns = [
  {
    host: "macOS (Apple Silicon)",
    cargoMs: 777,
    subrosaMs: 750,
    revision: "f1532abab5409610a41edfc24f1b6b5f21e51c87",
    pairs: 1,
    evidence: `${archivedEvidence}/macos-arm64-docs-rebuild.json`,
  },
  {
    host: "Linux x64",
    cargoMs: 743,
    subrosaMs: 670,
    revision: "7471c24182a47aa6d9f490266cfe40e2b4418217-dirty",
    pairs: 1,
    evidence: `${archivedEvidence}/linux-x64-docs-rebuild.json`,
  },
  {
    host: "Linux ARM64",
    cargoMs: 788,
    subrosaMs: 685,
    revision: "f1532abab5409610a41edfc24f1b6b5f21e51c87-dirty",
    pairs: 1,
    evidence: `${archivedEvidence}/linux-arm64-docs-rebuild.json`,
  },
  {
    host: "Windows x64",
    cargoMs: 2361,
    subrosaMs: 6005,
    revision: "74e99954e1ee4c900238a5ab2591adff615844f1-dirty",
    pairs: 1,
    evidence: `${archivedEvidence}/windows-x64-docs-rebuild.json`,
  },
];

const cargoBytes = 32_063_848;
const nextestBytes = 26_846_560;
const llvmCovBytes = 3_795_168;

export const run: BenchmarkRun = {
  label: "December 6, 2026 candidate",
  labelZh: "2026 年 12 月 6 日候选版",
  revision: evidenceRevision,
  workflowResults: `${site.repo}/blob/ba27fda6ad1478e3b4aca5b95e0a1c93092f9a77/benchmarks/README.md`,
  notes: {
    concurrent: "macOS contributes three pairs. The other hosts contribute one pair each.",
    reuse:
      "On Linux x64, the second build took 55 ms with Subrosa and 5.922 s with Cargo across five paired trials.",
    firstEdit:
      "Cargo completed the first edit in a new worktree sooner on all four hosts in this report.",
    docsRebuild:
      "Subrosa finished sooner on the three macOS and Linux observations. Cargo finished sooner on Windows x64. Each host has one matched pair.",
    docsSetup:
      "The December 6 suite used ripgrep at e89fff89 and Rust nightly-2026-11-25. Each host provides one Cargo/Subrosa pair.",
  },
  workflowHosts,
  docsRebuildMethod: `${archivedEvidence}/docs-rebuild-setup.json`,
  docsRebuildRuns,
  subrosaSizeBuild: {
    host: "Apple M1 Pro",
    revision: evidenceRevision,
    command: "cargo build --locked --profile dist --bin sr",
    sha256: "c8b8bb22b131df633b26fed94fcadb04c4c8188ca86850a30751387debba280c",
  },
  binaryFootprint: [
    { tool: "Subrosa", version: "0.1.0 candidate", bytes: 22_212_448 },
    { tool: "Cargo", version: "1.100.1", bytes: cargoBytes },
    { tool: "Nextest", version: "0.9.152", bytes: nextestBytes },
    { tool: "cargo-llvm-cov", version: "0.9.2", bytes: llvmCovBytes },
    { tool: "Cargo + Nextest", version: "Combined", bytes: cargoBytes + nextestBytes },
    {
      tool: "Cargo + Nextest + cargo-llvm-cov",
      version: "Combined",
      bytes: cargoBytes + nextestBytes + llvmCovBytes,
    },
  ],
};
