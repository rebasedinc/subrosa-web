import { ArrowRight } from "lucide-react";
import { HeroBenchmarkCard } from "@/components/benchmarks/hero-benchmark-card";
import { CommandBlock } from "@/components/site/command-block";
import { InstallCommands } from "@/components/site/install";
import { buttonVariants } from "@/components/ui/button";
import release from "../../../content/release.json";

export function Home({ chinese = false }: { chinese?: boolean }) {
  const prefix = chinese ? "/zh" : "";
  const version = release.tag.replace(/^subrosa-v/, "");
  return (
    <main className="page-gutter flex flex-1">
      <section className="mx-auto grid w-full max-w-7xl content-center items-center gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.06fr)] lg:gap-14 lg:py-20 xl:gap-20">
        <div className="flex min-w-0 flex-col items-start gap-6">
          {version && (
            <p className="type-label text-brand-text">
              {chinese ? "开源" : "Open source"} · v{version}
            </p>
          )}
          <h1 className="type-display max-w-[14ch]">
            {chinese ? "构建 Rust，复用已完成的工作。" : "Build Rust. Reuse the work."}
          </h1>
          <p className="type-body max-w-[47ch] text-muted-foreground sm:text-lg">
            {chinese
              ? "Subrosa 是 Rust 的构建和包管理工具。并行构建、检查和测试，在终端、编程智能体和 Git 工作树之间复用符合条件的成果。"
              : "Subrosa is a build and package manager for Rust. Build, check, and test in parallel. Reuse eligible work across terminals, coding agents, and Git worktrees."}
          </p>
          <div className="flex w-full min-w-0 flex-col gap-2">
            <p className="type-label text-muted-foreground">
              {chinese
                ? "使用现有 Cargo 工作区和标准 rustc。"
                : "Works with your Cargo workspace and stock rustc."}
            </p>
            {version ? (
              <InstallCommands chinese={chinese} />
            ) : (
              <CommandBlock command={"sr build\nsr test"} chinese={chinese} />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href={prefix + "/install"} className={buttonVariants({ size: "lg" })}>
              {chinese ? "安装 Subrosa" : "Install Subrosa"}
            </a>
            <a
              href={prefix + "/docs/quickstart"}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              {chinese ? "快速入门" : "Quickstart"}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </a>
          </div>
          <a
            className="type-label text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            href={prefix + "/docs/guides/agents"}
          >
            {chinese ? "与编程智能体一起使用" : "Use with coding agents"}
          </a>
        </div>
        <HeroBenchmarkCard chinese={chinese} />
      </section>
    </main>
  );
}
