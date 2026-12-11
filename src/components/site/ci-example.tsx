import { useI18n } from "fumadocs-ui/contexts/i18n";
import { CommandBlock } from "@/components/site/command-block";
import release from "../../../content/release.json";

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
      - uses: rebasedinc/subrosa@${release.revision}
        with:
          run: ci --locked`;

export function CiExample() {
  const chinese = useI18n().locale === "zh";
  if (!release.revision)
    return (
      <p role="status">
        {chinese
          ? "首个公开发行版通过验证后，此处会显示固定到该提交的工作流。如果已安装 sr，且工作区已提交 Cargo.lock，现在就可以运行 sr ci --locked。"
          : "Once the first public release passes verification, this page will show its pinned workflow. If sr is installed and your workspace has a committed Cargo.lock, you can run sr ci --locked now."}
      </p>
    );
  return <CommandBlock chinese={chinese} command={ciWorkflow} />;
}
