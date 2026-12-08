import { createFileRoute } from "@tanstack/react-router";
import { Why } from "@/components/site/why";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/why")({
  head: () =>
    pageHead({
      path: "/why",
      alternatePath: "/zh/why",
      title: "Why Subrosa",
      description:
        "Try Subrosa in your Cargo workspace and share Rust build work across terminals, agents, and worktrees.",
    }),
  component: () => <Why />,
});
