import { Link } from "@tanstack/react-router";
import { CommandBlock } from "@/components/site/command-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SitePage } from "@/components/site/page";
import { buttonVariants } from "@/components/ui/button";
import release from "../../../content/release.json";
import { site } from "@/lib/site";

export function InstallCommands({ chinese = false }: { chinese?: boolean }) {
  if (!release.tag) return null;
  const version = release.tag.replace(/^subrosa-v/, "");
  const download = `${site.repo}/releases/download/${release.tag}`;
  return (
    <Tabs className="w-full min-w-0" defaultValue="unix">
      <TabsList aria-label={chinese ? "选择操作系统" : "Choose an operating system"}>
        <TabsTrigger className="px-3" value="unix">
          macOS / Linux
        </TabsTrigger>
        <TabsTrigger className="px-3" value="windows">
          Windows PowerShell
        </TabsTrigger>
      </TabsList>
      <TabsContent value="unix">
        <CommandBlock
          chinese={chinese}
          command={`curl -fsSL ${download}/install.sh | sh -s -- ${version} ${release.revision}`}
        />
      </TabsContent>
      <TabsContent value="windows">
        <CommandBlock
          chinese={chinese}
          command={`& ([scriptblock]::Create((irm ${download}/install.ps1))) ${version} ${release.revision}`}
        />
      </TabsContent>
    </Tabs>
  );
}

export function Installer({ chinese = false }: { chinese?: boolean }) {
  const version = release.tag.replace(/^subrosa-v/, "");
  const guide = chinese ? "/zh/docs/install" : "/docs/install";
  return (
    <SitePage title={chinese ? "安装 Subrosa" : "Install Subrosa"}>
      <p>
        {chinese
          ? "sr 是独立的可执行文件。支持 Apple 芯片 Mac、Linux x64 和 Arm64（glibc 2.17 或更高版本，或 musl），以及 Windows x64。"
          : "Install the standalone sr executable on Apple Silicon macOS, Linux x64 or Arm64 with glibc 2.17 or later, or musl, or Windows x64."}
      </p>
      {version ? (
        <>
          <a className="underline" href={`${site.repo}/releases/tag/${release.tag}`}>
            {chinese ? "发行版本" : "Release"} {version}
          </a>
          <InstallCommands chinese={chinese} />
          <p>
            {chinese
              ? "安装程序会校验签名和校验和。运行 "
              : "The installer checks the signature and checksum. Run "}
            <code>sr --version</code>
            {chinese ? "，确认输出包含此版本和提交号。" : " to confirm the version and revision."}
          </p>
        </>
      ) : (
        <p role="status">
          {chinese
            ? "首个公开发行版尚未发布。发布后，此页将显示安装命令。"
            : "The first public release is pending. Installation commands will appear here when its downloads are available."}
        </p>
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
