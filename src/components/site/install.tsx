import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { CommandBlock } from "@/components/site/command-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SitePage } from "@/components/site/page";
import { buttonVariants } from "@/components/ui/button";
import release from "../../../content/release.json";
import { platformNames } from "@/lib/platforms";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

type InstallPlatform = "unix" | "windows";

function InstallCommands({ chinese, platform }: { chinese: boolean; platform: InstallPlatform }) {
  const navigate = useNavigate();
  const install = chinese ? "/zh/install" : "/install";
  const windowsInstall = chinese ? "/zh/install/windows" : "/install/windows";
  const version = release.tag.replace(/^subrosa-v/, "");
  const download = version ? `${site.repo}/releases/download/${release.tag}` : undefined;
  const platforms = [
    {
      key: "unix",
      title: "macOS / Linux",
      script: download && `${download}/install.sh`,
      command:
        download && `curl -fsSL ${download}/install.sh | sh -s -- ${version} ${release.revision}`,
    },
    {
      key: "windows",
      title: "Windows",
      script: download && `${download}/install.ps1`,
      command:
        download &&
        `& ([scriptblock]::Create((irm ${download}/install.ps1))) ${version} ${release.revision}`,
    },
  ];

  return (
    <Tabs
      className="w-full min-w-0"
      value={platform}
      onValueChange={(next) => {
        if (next === "unix" || next === "windows")
          void navigate({
            to: next === "windows" ? windowsInstall : install,
            resetScroll: false,
          });
      }}
    >
      <noscript>
        <a className="underline" href={platform === "windows" ? install : windowsInstall}>
          {platform === "windows" ? "macOS / Linux" : "Windows"}
        </a>
      </noscript>
      <TabsList aria-label={chinese ? "选择操作系统" : "Choose an operating system"}>
        {platforms.map(({ key, title }) => (
          <TabsTrigger key={key} className="px-2 sm:px-3" value={key}>
            {title}
          </TabsTrigger>
        ))}
      </TabsList>
      {platforms.map(({ key, script, command }) => (
        <TabsContent key={key} value={key} className="min-w-0 data-ending-style:hidden">
          {command && script ? (
            <>
              <CommandBlock
                command={command}
                chinese={chinese}
                copyLabel={chinese ? "复制命令" : "Copy command"}
              />
              <div className="flex justify-end pt-1">
                <a href={script} className={cn(buttonVariants({ variant: "link" }), "px-0")}>
                  {chinese ? "查看安装脚本" : "View install script"}
                  <ArrowUpRight data-icon="inline-end" aria-hidden />
                </a>
              </div>
            </>
          ) : (
            <p className="rounded-md border border-border bg-card p-4 text-sm text-card-foreground">
              {key === "windows"
                ? chinese
                  ? "Windows x64 使用 PowerShell 安装。构建 Rust 项目需要 Visual Studio Build Tools 的 C++ 工具链。"
                  : "Use PowerShell on Windows x64. To build Rust projects, install the C++ toolchain from Visual Studio Build Tools."
                : chinese
                  ? "macOS 和 Linux 需要 curl、tar 和 OpenSSH。构建项目时，Apple 芯片 Mac 需要 Xcode 命令行工具，Linux x64 或 ARM64 需要 C 链接器，并使用 glibc 2.17 或更高版本，或使用 musl。"
                  : "Use curl, tar, and OpenSSH. Builds need Xcode Command Line Tools on Apple Silicon, or a C linker on Linux x64 or ARM64 with glibc 2.17 or later, or musl."}
            </p>
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}

export function Installer({
  chinese = false,
  platform = "unix",
}: {
  chinese?: boolean;
  platform?: InstallPlatform;
}) {
  const version = release.tag.replace(/^subrosa-v/, "");
  const guide = chinese ? "/zh/docs/install" : "/docs/install";
  const mac = platformNames["macos-arm64"];
  const linux = [platformNames["linux-x64"], platformNames["linux-arm64"]];
  const windows = platformNames["windows-x64"];
  return (
    <SitePage title={chinese ? "安装 Subrosa" : "Install Subrosa"}>
      <p>
        {chinese
          ? `sr 是独立的可执行文件。支持 ${mac}、${linux.join(" 和 ")}（glibc 2.17 或更高版本，或 musl），以及 ${windows}。`
          : `Install the standalone sr executable on ${mac}, ${linux.join(" or ")} with glibc 2.17 or later, or musl, or ${windows}.`}
      </p>
      {version ? (
        <>
          <a className="underline" href={`${site.repo}/releases/tag/${release.tag}`}>
            {chinese ? "发行版本" : "Release"} {version}
          </a>
          <InstallCommands chinese={chinese} platform={platform} />
          <p>
            {chinese
              ? "安装程序会校验签名和校验和。运行 "
              : "The installer checks the signature and checksum. Run "}
            <code>sr --version</code>
            {chinese ? "，确认输出包含此版本和提交号。" : " to confirm the version and revision."}
          </p>
        </>
      ) : (
        <>
          <p role="status">
            {chinese
              ? "首个公开发行版尚未发布。发布后，此页将显示安装命令。"
              : "The first public release is pending. Installation commands will appear here when its downloads are available."}
          </p>
          <InstallCommands chinese={chinese} platform={platform} />
        </>
      )}
      <p className="flex flex-wrap gap-x-4 text-sm">
        <a className="underline" href={guide}>
          {chinese ? "安装要求" : "Prerequisites"}
        </a>
        <a className="underline" href={guide + "#remove"}>
          {chinese ? "卸载" : "Uninstall"}
        </a>
        <a className="underline" href={guide + "#update"}>
          {chinese ? "更新和回滚" : "Update and roll back"}
        </a>
      </p>
      <Link
        to={chinese ? "/zh/docs/$" : "/docs/$"}
        params={{ _splat: "install" }}
        className={buttonVariants({ variant: "outline" })}
      >
        {chinese ? "安装、验证、更新和回滚" : "Install, verify, update, and roll back"}
      </Link>
    </SitePage>
  );
}
