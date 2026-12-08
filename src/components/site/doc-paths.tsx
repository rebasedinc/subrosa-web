import { ArrowUpRight, Bot, FolderCode, Plus, Workflow } from "lucide-react";
import { useI18n } from "fumadocs-ui/contexts/i18n";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const paths = [
  {
    path: "/quickstart",
    icon: FolderCode,
    en: ["I have a Rust project", "Try Subrosa in a Cargo workspace without migrating."],
    zh: ["我已有 Rust 项目", "在现有 Cargo 工作区中试用，无需迁移。"],
  },
  {
    path: "/guides/agents",
    icon: Bot,
    en: ["I work with coding agents", "Share build results across terminals and worktrees."],
    zh: ["我使用编程智能体", "在不同终端和工作树之间共享构建结果。"],
  },
  {
    path: "/guides/ci",
    icon: Workflow,
    en: ["I manage Rust CI", "Evaluate store restoration, sharding, and test policy."],
    zh: ["我管理 Rust CI", "了解存储恢复、任务分片和测试策略。"],
  },
  {
    path: "/new-project",
    icon: Plus,
    en: ["I’m starting a new project", "Create a package with a native Subrosa manifest."],
    zh: ["我要创建新项目", "使用原生 Subrosa 清单创建一个包。"],
  },
] as const;

export function DocPaths() {
  const locale = useI18n().locale === "zh" ? "zh" : "en";
  const docs = locale === "zh" ? "/zh/docs" : "/docs";
  return (
    <div className="not-prose my-5 grid gap-3 sm:grid-cols-2">
      {paths.map(({ path, icon: Icon, [locale]: [title, description] }) => (
        <a key={path} href={docs + path} className="group rounded-lg">
          <Card className="h-full group-hover:border-brand-text">
            <CardHeader className="grid grid-cols-[auto_1fr_auto] items-start gap-x-3">
              <Icon aria-hidden className="mt-0.5 size-4 text-brand-text" />
              <div>
                <CardTitle className="text-base">{title}</CardTitle>
                <CardDescription className="mt-1 text-sm">{description}</CardDescription>
              </div>
              <ArrowUpRight aria-hidden className="mt-1 size-3.5 text-muted-foreground" />
            </CardHeader>
          </Card>
        </a>
      ))}
    </div>
  );
}
