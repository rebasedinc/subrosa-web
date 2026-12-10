import { createFileRoute, redirect } from "@tanstack/react-router";

// The install page moved to the download page. public/_redirects sends the same redirect in production.
export const Route = createFileRoute("/install_/windows")({
  beforeLoad: () => {
    throw redirect({ to: "/download", replace: true });
  },
});
