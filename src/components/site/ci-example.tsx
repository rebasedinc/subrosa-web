import { useI18n } from "fumadocs-ui/contexts/i18n";
import { CommandBlock } from "@/components/site/command-block";

export const ciWorkflow = `name: Subrosa shadow
on:
  push:
    branches: [main]
  pull_request:
permissions:
  contents: read
jobs:
  subrosa-shadow:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1
        with:
          persist-credentials: false
      - uses: rebasedinc/subrosa-action@f0e5fdc2479449a82ad43b9ba23770af3e0c933f # v0.1.0
        with:
          run: ci --locked`;

export function CiExample() {
  const chinese = useI18n().locale === "zh";
  return <CommandBlock chinese={chinese} command={ciWorkflow} />;
}
