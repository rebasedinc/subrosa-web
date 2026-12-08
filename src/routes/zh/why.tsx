import { createFileRoute } from "@tanstack/react-router";
import { Why } from "@/components/site/why";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/zh/why")({
  head: () =>
    pageHead({
      path: "/zh/why",
      locale: "zh",
      alternatePath: "/why",
      title: "为何选择 Subrosa",
      description:
        "在现有 Cargo 工作区试用 Subrosa，在终端、智能体和工作树之间共享 Rust 构建成果。",
    }),
  component: () => <Why chinese />,
});
