import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Grid2X2, Terminal } from "lucide-react";
import release from "../../../content/release.json";
import { HeroBenchmarkCard } from "@/components/benchmarks/hero-benchmark-card";
import { buttonVariants } from "@/components/ui/button";
import { site } from "@/lib/site";

export function BenchmarkHero({ chinese = false }: { chinese?: boolean }) {
  const install = chinese ? "/zh/install" : "/install";
  const docs = chinese ? "/zh/docs" : "/docs";
  return (
    <main className="home-hero">
      <div className="home-hero-copy">
        <h1>
          {chinese ? (
            <>
              为 Rust 开发体验
              <br />
              打造<span>新基础。</span>
            </>
          ) : (
            <>
              A new foundation
              <br />
              for <span>Rust DX.</span>
            </>
          )}
        </h1>
        <p>
          {chinese ? (
            <>
              在现有 Cargo 工作区中运行 <code>sr build</code>。Subrosa
              在工作树之间共享经过验证的构建和测试结果。
            </>
          ) : (
            <>
              Run <code>sr build</code> in your existing Cargo workspace. Share verified builds and
              test results across worktrees.
            </>
          )}
        </p>
        <div className="home-hero-actions">
          <Link to={install} className={buttonVariants({ size: "lg" })}>
            <Terminal aria-hidden />
            {chinese ? "安装到 macOS / Linux" : "Install for macOS / Linux"}
          </Link>
          <Link
            to={chinese ? "/zh/install/windows" : "/install/windows"}
            aria-label={chinese ? "安装到 Windows" : "Install for Windows"}
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            <Grid2X2 aria-hidden />
            Windows
          </Link>
        </div>
        <div className="home-hero-links">
          <a href={docs + "/quickstart#try"}>
            {chinese ? "快速开始" : "Quickstart"}
            <ArrowUpRight aria-hidden />
          </a>
          <a
            href={
              release.tag
                ? site.repo + "/issues/new?template=problem.yml"
                : docs + "/troubleshooting#report-a-problem"
            }
          >
            {chinese ? "报告问题" : "Report a problem"}
            <ArrowUpRight aria-hidden />
          </a>
        </div>
      </div>
      <HeroBenchmarkCard chinese={chinese} />
    </main>
  );
}
