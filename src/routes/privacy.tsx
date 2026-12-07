import { createFileRoute } from "@tanstack/react-router";
import { AnalyticsPreferences } from "@/components/site/analytics";
import { SitePage } from "@/components/site/page";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead({
      path: "/privacy",
      title: "Privacy",
      description: "Website analytics and privacy choices for subrosa.sh.",
      index: false,
    }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <SitePage title="Privacy">
      <p>
        Rebased, Inc. operates subrosa.sh. Cloudflare hosts the site and provides aggregate traffic
        and page performance measurements through Cloudflare Web Analytics.
      </p>
      <p>
        When Google Analytics is available and you allow it, Google measures page visits using
        analytics cookies. Your choice can be changed below.
      </p>
      <AnalyticsPreferences />
    </SitePage>
  );
}
