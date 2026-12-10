import { createFileRoute } from "@tanstack/react-router";
import release from "../../../content/release.json";
import { Download } from "@/components/site/download";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/zh/download")({
  head: () =>
    pageHead({
      path: "/zh/download",
      locale: "zh",
      alternatePath: "/download",
      title: "下载",
      description: "下载适用于 macOS、Linux 和 Windows 的 subrosa，或在 CI 和容器中安装。",
      index: Boolean(release.tag),
    }),
  component: () => <Download chinese />,
});
