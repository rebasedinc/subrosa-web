import { createFileRoute, Link } from "@tanstack/react-router";
import { SitePage } from "@/components/site/page";
import { buttonVariants } from "@/components/ui/button";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/install")({
  head: () =>
    pageHead({
      path: "/install",
      title: "Install",
      description: "Find installation instructions for Subrosa on macOS, Linux, and Windows.",
      index: false,
    }),
  component: InstallPage,
});

function InstallPage() {
  return (
    <SitePage title="Install">
      <p>The install page is coming. The docs cover installation on macOS, Linux, and Windows.</p>
      <Link
        to="/docs/$"
        params={{ _splat: "install" }}
        className={buttonVariants({ variant: "outline" })}
      >
        Read installation instructions
      </Link>
    </SitePage>
  );
}
