import { Link } from "@tanstack/react-router";
import { ArrowRight, Container, Workflow } from "lucide-react";
import type { ReactNode } from "react";
import publishedRelease from "../../../content/release.json";
import { CommandBlock } from "@/components/site/command-block";
import { LogoMark } from "@/components/site/logo";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

type Release = { tag: string; revision: string };
type Archive = { label: string; file: string };

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-lg border border-border bg-card p-6 text-left sm:p-8">
      <h2 className="text-2xl font-medium tracking-tight text-foreground">{title}</h2>
      {children}
    </section>
  );
}

function Description({ children }: { children: ReactNode }) {
  return <p className="-mt-2 text-sm leading-relaxed text-muted-foreground">{children}</p>;
}

/** The install command once a release is out; a labeled placeholder until then. */
function Command({ command, chinese }: { command?: string; chinese: boolean }) {
  if (command)
    return (
      <CommandBlock command={command} chinese={chinese} copyLabel={chinese ? "复制" : "Copy"} />
    );
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-border px-4 py-3.5 text-sm text-muted-foreground">
      {chinese ? "安装命令将随首个公开发行版提供" : "Install command ships with the first release"}
      <Badge variant="secondary">{chinese ? "即将推出" : "Soon"}</Badge>
    </div>
  );
}

function Archives({
  download,
  archives,
  chinese,
}: {
  download?: string;
  archives: Archive[];
  chinese: boolean;
}) {
  if (!download) return null;
  return (
    <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
      <span>{chinese ? "或下载压缩包：" : "Or download the archive:"}</span>
      {archives.map(({ label, file }) => (
        <a
          key={file}
          href={`${download}/${file}`}
          className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
        >
          {label}
        </a>
      ))}
    </p>
  );
}

export function Download({
  chinese = false,
  release = publishedRelease,
}: {
  chinese?: boolean;
  release?: Release;
}) {
  const docs = chinese ? "/zh/docs" : "/docs";
  const version = release.tag.replace(/^subrosa-v/, "");
  const download = version ? `${site.repo}/releases/download/${release.tag}` : undefined;
  const unix =
    download && `curl -fsSL ${download}/install.sh | sh -s -- ${version} ${release.revision}`;
  const windows =
    download &&
    `& ([scriptblock]::Create((irm ${download}/install.ps1))) ${version} ${release.revision}`;
  const ciButton = cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 gap-2 px-4");
  const footLink =
    "inline-flex min-h-11 items-center gap-1 transition-colors hover:text-foreground sm:min-h-0";

  return (
    <main className="page-gutter flex flex-1 flex-col items-center py-16 text-center md:py-24">
      <LogoMark alt="" className="h-20 md:h-24" />
      <h1 className="type-display mt-8">{chinese ? "下载 subrosa" : "Download subrosa"}</h1>
      <p className="mt-4 text-muted-foreground">
        {version ? (
          <>
            {chinese ? "版本" : "Version"} {version} ·{" "}
            <a
              href={`${site.repo}/releases/tag/${release.tag}`}
              className="text-foreground underline underline-offset-4"
            >
              {chinese ? "发行说明" : "Release notes"}
            </a>
          </>
        ) : chinese ? (
          "首个公开发行版即将推出。"
        ) : (
          "The first public release is coming soon."
        )}
      </p>

      <div className="mt-14 grid w-full max-w-5xl gap-5 md:grid-cols-2">
        <Card title="macOS">
          <Description>
            {chinese
              ? "适用于 Apple 芯片的 Mac。构建 Rust 项目需要 Xcode 命令行工具。"
              : "For Apple Silicon Macs. Building Rust projects needs the Xcode Command Line Tools."}
          </Description>
          <div className="mt-auto flex flex-col gap-5">
            <Command command={unix} chinese={chinese} />
            <Archives
              download={download}
              chinese={chinese}
              archives={[{ label: "Apple Silicon", file: "subrosa-aarch64-apple-darwin.tar.gz" }]}
            />
          </div>
        </Card>
        <Card title="Linux">
          <Description>
            {chinese
              ? "适用于 x64 和 ARM64，需要 glibc 2.17 或更高版本，或 musl。安装需要 curl、tar 和 OpenSSH，构建需要 C 链接器。"
              : "For x64 and ARM64 with glibc 2.17 or later, or musl. Installing needs curl, tar, and OpenSSH; building needs a C linker."}
          </Description>
          <div className="mt-auto flex flex-col gap-5">
            <Command command={unix} chinese={chinese} />
            <Archives
              download={download}
              chinese={chinese}
              archives={[
                { label: "x64", file: "subrosa-x86_64-unknown-linux-gnu.tar.gz" },
                { label: "ARM64", file: "subrosa-aarch64-unknown-linux-gnu.tar.gz" },
                { label: "x64 musl", file: "subrosa-x86_64-unknown-linux-musl.tar.gz" },
                { label: "ARM64 musl", file: "subrosa-aarch64-unknown-linux-musl.tar.gz" },
              ]}
            />
          </div>
        </Card>
        <Card title="Windows">
          <Description>
            {chinese
              ? "适用于 x64，在 PowerShell 中安装。构建需要 Visual Studio Build Tools 中的 C++ 工具。"
              : "For x64, installed from PowerShell. Building needs the C++ tools from Visual Studio Build Tools."}
          </Description>
          <div className="mt-auto flex flex-col gap-5">
            <Command command={windows} chinese={chinese} />
            <Archives
              download={download}
              chinese={chinese}
              archives={[{ label: "x64 (.zip)", file: "subrosa-x86_64-pc-windows-msvc.zip" }]}
            />
          </div>
        </Card>
        <Card title={chinese ? "CI 和容器" : "CI and containers"}>
          <Description>
            {chinese
              ? "在 GitHub Actions 中安装经过验证的发行版，或从已发布的容器镜像中复制 sr。"
              : "Install a verified release in GitHub Actions, or copy sr from the published container image."}
          </Description>
          <div className="mt-auto flex flex-wrap gap-3">
            <a href={`${docs}/guides/ci#github-actions`} className={ciButton}>
              <Workflow aria-hidden />
              GitHub Action
            </a>
            <a href={`${docs}/guides/containers#release-image`} className={ciButton}>
              <Container aria-hidden />
              {chinese ? "容器镜像" : "Container image"}
            </a>
          </div>
        </Card>
      </div>

      <p className="mt-10 flex flex-col items-center gap-x-6 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:justify-center">
        <a href={`${docs}/install#check-an-archive-by-hand`} className={footLink}>
          {chinese ? "手动验证压缩包" : "Verify an archive by hand"}
        </a>
        <a href={`${docs}/install#update-and-roll-back`} className={footLink}>
          {chinese ? "更新、回滚和卸载" : "Update, roll back, and uninstall"}
        </a>
        <Link
          to={chinese ? "/zh/docs/$" : "/docs/$"}
          params={{ _splat: "quickstart" }}
          reloadDocument
          className={cn(footLink, "text-foreground")}
        >
          {chinese ? "快速开始" : "Next: Quickstart"}
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      </p>
    </main>
  );
}
