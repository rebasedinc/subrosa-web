import { createFileRoute } from "@tanstack/react-router";
import release from "../../content/release.json";
import { Download } from "@/components/site/download";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/download")({
  head: () =>
    pageHead({
      path: "/download",
      alternatePath: "/zh/download",
      title: "Download",
      description:
        "Download subrosa for macOS, Linux, and Windows, or install it in CI and containers.",
      index: Boolean(release.tag),
    }),
  component: () => <Download />,
});
