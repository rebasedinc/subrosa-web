import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const copy = {
  en: {
    title: "Why Subrosa",
    headline: "Keep working while Rust builds.",
    description:
      "Subrosa builds and tests Rust projects. Try it in your Cargo workspace, then see what it can share across terminals, agents, and worktrees.",
    primary: "Try it in your project",
    secondary: "Explore the benchmarks",
    sections: [
      [
        "Start with the project you have",
        "Open a Cargo workspace and run sr build or sr test. Your Cargo manifests stay in place. You can preview a migration whenever you're ready.",
      ],
      [
        "Share work across checkouts",
        "When the compiler, configuration, and inputs match, Subrosa can reuse a build output from another worktree. Independent commands can make progress together while Subrosa schedules CPU and memory across them.",
      ],
      [
        "Know what was reused",
        "Build summaries tell you what compiled and what was reused. You can ask why a crate rebuilt, or run eligible reused tests again to verify their results.",
      ],
    ],
    sectionLinks: ["Quickstart", "Parallel work", "Testing and reuse"],
  },
  zh: {
    title: "为何选择 Subrosa",
    headline: "Rust 在构建，开发可以继续。",
    description:
      "Subrosa 用于构建和测试 Rust 项目。你可以在现有 Cargo 工作区试用，了解多个终端、智能体和工作树之间可以共享哪些构建成果。",
    primary: "在你的项目中试用",
    secondary: "查看性能基准",
    sections: [
      [
        "从现有项目开始",
        "打开 Cargo 工作区并运行 sr build 或 sr test。Cargo 清单保留原样。准备好迁移时，可以先预览结果。",
      ],
      [
        "跨工作树共享构建成果",
        "当编译器、配置和输入一致时，Subrosa 可以复用其他工作树中的构建产物。独立命令可以并行推进，Subrosa 会协调它们所需的 CPU 和内存。",
      ],
      [
        "了解哪些结果得到了复用",
        "构建摘要会列出重新编译和复用的内容。你可以查询 crate 重建的原因，也可以重新运行符合条件的已复用测试，验证结果。",
      ],
    ],
    sectionLinks: ["快速入门", "并行开发", "测试与复用"],
  },
};

export function Why({ chinese = false }: { chinese?: boolean }) {
  const t = copy[chinese ? "zh" : "en"];
  const docs = chinese ? "/zh/docs" : "/docs";
  const paths = ["/quickstart", "/guides/parallel-work", "/development#testing"];
  return (
    <main className="page-gutter flex-1">
      <div className="mx-auto max-w-(--breakpoint-2xl) py-16 sm:py-24">
        <p className="mb-5 text-sm font-medium text-brand-text">{t.title}</p>
        <h1 className="type-display max-w-[18ch]">{t.headline}</h1>
        <p className="type-body measure mt-5 text-muted-foreground">{t.description}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={docs + "/quickstart"} className={buttonVariants({ size: "lg" })}>
            {t.primary}
          </a>
          <a
            href={docs + "/benchmarks"}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            {t.secondary}
          </a>
        </div>
        <div className="mt-16 grid gap-8 border-t border-border pt-8 md:grid-cols-3 md:gap-12">
          {t.sections.map(([title, description], index) => (
            <section key={title} className="space-y-3">
              <h2 className="text-lg font-medium">{title}</h2>
              <p className="max-w-[42ch] text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
              <a
                href={docs + paths[index]}
                className="inline-flex items-center gap-1.5 text-sm text-brand-text underline-offset-4 hover:underline"
              >
                {t.sectionLinks[index]} <ArrowRight className="size-4" aria-hidden />
              </a>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
