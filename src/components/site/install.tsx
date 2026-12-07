import { Link } from "@tanstack/react-router";
import { SitePage } from "@/components/site/page";
import { buttonVariants } from "@/components/ui/button";
import release from "../../../content/release.json";
import { site } from "@/lib/site";

export function Installer({ chinese = false }: { chinese?: boolean }) {
  const version = release.tag.replace(/^subrosa-v/, "");
  const download = `${site.repo}/releases/download/${release.tag}`;
  return (
    <SitePage title={chinese ? "安装 Subrosa" : "Install Subrosa"}>
      <p>
        {chinese
          ? "sr 是独立的可执行文件。支持 Apple 芯片 Mac、Linux x64 和 Arm64（glibc 2.39 或更高版本），以及 Windows x64。"
          : "Install the standalone sr executable on Apple Silicon macOS, Linux x64 or Arm64 with glibc 2.39 or later, or Windows x64."}
      </p>
      {version ? (
        <>
          <a className="underline" href={`${site.repo}/releases/tag/${release.tag}`}>
            {chinese ? "发行版本" : "Release"} {version}
          </a>
          <h2>macOS / Linux</h2>
          <pre className="w-full overflow-x-auto">
            <code>{`curl -fsSL ${download}/install.sh | sh -s -- ${version} ${release.revision}`}</code>
          </pre>
          <h2>Windows PowerShell</h2>
          <pre className="w-full overflow-x-auto">
            <code>{`& ([scriptblock]::Create((irm ${download}/install.ps1))) ${version} ${release.revision}`}</code>
          </pre>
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
