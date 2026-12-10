import campaign from "../../content/benchmark-campaign.json";
import { createFileRoute } from "@tanstack/react-router";
import report from "../../content/benchmark-report.json";

export const Route = createFileRoute("/benchmark-data.json")({
  server: {
    handlers: { GET: () => Response.json({ ...report, archivedCampaign: campaign }) },
  },
});
