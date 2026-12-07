import { createFileRoute } from "@tanstack/react-router";
import { Installer } from "@/components/site/install";
import release from "../../../content/release.json";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/zh/install")({
  head: () =>
    pageHead({
      path: "/zh/install",
      locale: "zh",
      alternatePath: "/install",
      title: "安装",
      description: "查看在 macOS、Linux 和 Windows 上安装 Subrosa 的说明。",
      index: Boolean(release.tag),
    }),
  component: () => <Installer chinese />,
});
