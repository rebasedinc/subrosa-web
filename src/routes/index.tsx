import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/site/home";
import { pageHead, websiteSchema } from "@/lib/metadata";
import { site } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead({ path: "/", alternatePath: "/zh" }),
    scripts: [websiteSchema("/", "en", site.description)],
  }),
  component: () => <Home />,
});
