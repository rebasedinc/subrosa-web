import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/benchmarks")({
  beforeLoad: () => {
    throw redirect({ to: "/docs/$", params: { _splat: "benchmarks" }, replace: true });
  },
});
