import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/zh/why")({
  beforeLoad: () => {
    throw redirect({ to: "/zh/docs/$", params: { _splat: "" }, replace: true });
  },
});
