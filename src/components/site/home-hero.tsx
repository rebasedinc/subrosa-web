import { Link } from "@tanstack/react-router";
import { ArrowRight, Download } from "lucide-react";
import { LogoMark } from "@/components/site/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function HomeHero({ chinese = false }: { chinese?: boolean }) {
  return (
    <main className="page-gutter flex flex-1 flex-col items-center justify-center gap-12 py-16 text-center md:gap-14">
      <h1>
        <LogoMark alt="subrosa" className="h-[clamp(12rem,26vw,19rem)]" />
      </h1>
      <div className="flex flex-col items-center gap-5">
        <p className="text-lg text-muted-foreground">
          {chinese
            ? "面向 Rust 的构建系统和包管理器。"
            : "A build system and package manager for Rust."}
        </p>
        <Link
          to={chinese ? "/zh/download" : "/download"}
          className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 px-6 text-base")}
        >
          <Download aria-hidden />
          {chinese ? "下载" : "Download"}
        </Link>
        <Link
          to={chinese ? "/zh/docs/$" : "/docs/$"}
          params={{ _splat: "benchmarks" }}
          reloadDocument
          className="group inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {chinese ? "查看性能基准" : "See the benchmarks"}
          <ArrowRight
            aria-hidden
            className="size-3.5 transition-transform duration-(--motion-control) ease-(--ease-control) group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </main>
  );
}
