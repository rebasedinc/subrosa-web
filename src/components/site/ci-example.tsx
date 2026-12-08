import { useI18n } from "fumadocs-ui/contexts/i18n";
import { CommandBlock } from "@/components/site/command-block";
import release from "../../../content/release.json";

export function CiExample() {
  const chinese = useI18n().locale === "zh";
  if (!release.revision)
    return (
      <p role="status">
        {chinese
          ? "首个公开发行版通过验证后，此处会显示固定到该提交的完整工作流。现在可以先在已安装 sr 的环境中运行 sr ci。"
          : "The complete pinned workflow will appear here once the first public release is verified. You can run sr ci now in an environment where sr is already installed."}
      </p>
    );
  return (
    <CommandBlock
      chinese={chinese}
      command={`name: CI
on:
  push:
    branches: [main]
  pull_request:
permissions:
  contents: read
jobs:
  ci:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1
        with:
          persist-credentials: false
      - uses: rebasedinc/subrosa@${release.revision}`}
    />
  );
}
