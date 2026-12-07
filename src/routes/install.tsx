import { createFileRoute } from "@tanstack/react-router";
import { Installer } from "@/components/site/install";
import release from "../../content/release.json";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/install")({
  head: () =>
    pageHead({
      path: "/install",
      alternatePath: "/zh/install",
      title: "Install",
      description: "Find installation instructions for Subrosa on macOS, Linux, and Windows.",
      index: Boolean(release.tag),
    }),
  component: () => <Installer />,
});
