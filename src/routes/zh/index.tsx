import { createFileRoute } from "@tanstack/react-router";
import { BenchmarkHero } from "@/components/site/benchmark-hero";
import { chineseDescription } from "@/lib/locales";
import { pageHead, websiteSchema } from "@/lib/metadata";

export const Route = createFileRoute("/zh/")({
  head: () => ({
    ...pageHead({ path: "/zh", locale: "zh", alternatePath: "/", description: chineseDescription }),
    scripts: [websiteSchema("/zh", "zh", chineseDescription)],
  }),
  component: () => <BenchmarkHero chinese />,
});
