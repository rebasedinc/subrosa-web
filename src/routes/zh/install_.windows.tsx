import { createFileRoute } from "@tanstack/react-router";
import { Installer } from "@/components/site/install";
import release from "../../../content/release.json";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/zh/install_/windows")({
  head: () =>
    pageHead({
      path: "/zh/install/windows",
      locale: "zh",
      alternatePath: "/install/windows",
      title: "在 Windows 上安装",
      description: "使用 PowerShell 在 Windows x64 上安装 Subrosa。",
      index: Boolean(release.tag),
    }),
  component: () => <Installer platform="windows" chinese />,
});
