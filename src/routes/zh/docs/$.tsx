import { createFileRoute } from "@tanstack/react-router";
import { Documentation, loadDocumentation } from "@/components/site/documentation";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/zh/docs/$")({
  loader: ({ params }) => loadDocumentation("zh", params._splat),
  head: ({ loaderData }) =>
    loaderData
      ? pageHead({
          path: loaderData.url,
          locale: "zh",
          title: loaderData.title,
          description: loaderData.description,
          alternatePath: loaderData.alternatePath,
          type: "article",
        })
      : {},
  component: () => <Documentation data={Route.useLoaderData()} locale="zh" />,
});
