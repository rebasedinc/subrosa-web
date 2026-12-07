import { createFileRoute, Link } from "@tanstack/react-router";
import { SitePage } from "@/components/site/page";
import { buttonVariants } from "@/components/ui/button";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/zh/install")({
  head: () =>
    pageHead({
      path: "/zh/install",
      locale: "zh",
      alternatePath: "/install",
      title: "安装",
      description: "查看在 macOS、Linux 和 Windows 上安装 Subrosa 的说明。",
      index: false,
    }),
  component: InstallPage,
});

function InstallPage() {
  return (
    <SitePage title="安装">
      <p>安装页面正在准备中。你现在可以查看文档中适用于 macOS、Linux 和 Windows 的安装说明。</p>
      <Link
        to="/zh/docs/$"
        params={{ _splat: "install" }}
        className={buttonVariants({ variant: "outline" })}
      >
        查看安装说明
      </Link>
    </SitePage>
  );
}
