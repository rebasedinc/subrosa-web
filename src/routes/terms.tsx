import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/page";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageHead({
      path: "/terms",
      title: "Terms",
      description: "The Subrosa terms of service are forthcoming.",
      index: false,
    }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <SitePage title="Terms">
      <p>Rebased, Inc. will publish the Subrosa terms of service here.</p>
    </SitePage>
  );
}
