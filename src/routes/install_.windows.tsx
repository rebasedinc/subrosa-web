import { createFileRoute } from "@tanstack/react-router";
import { Installer } from "@/components/site/install";
import release from "../../content/release.json";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/install_/windows")({
  head: () =>
    pageHead({
      path: "/install/windows",
      alternatePath: "/zh/install/windows",
      title: "Install on Windows",
      description: "Install the Windows x64 release of Subrosa with PowerShell.",
      index: Boolean(release.tag),
    }),
  component: () => <Installer platform="windows" />,
});
