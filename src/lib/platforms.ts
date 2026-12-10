import type { BenchmarkPlatform } from "@/lib/hero-benchmark-results";

export const platformNames = {
  "macos-arm64": "macOS (Apple Silicon)",
  "linux-x64": "Linux x64",
  "linux-arm64": "Linux ARM64",
  "windows-x64": "Windows x64",
} satisfies Record<BenchmarkPlatform, string>;

export function platformLabel(name: string) {
  if (name === "macOS Arm64") return platformNames["macos-arm64"];
  if (name === "Linux Arm64") return platformNames["linux-arm64"];
  return name;
}
