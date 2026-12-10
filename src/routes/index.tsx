import { createFileRoute } from "@tanstack/react-router";
import { BenchmarkHero } from "@/components/site/benchmark-hero";
import { pageHead, websiteSchema } from "@/lib/metadata";
import { site } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead({ path: "/", alternatePath: "/zh" }),
    scripts: [websiteSchema("/", "en", site.description)],
  }),
  component: BenchmarkHero,
});
