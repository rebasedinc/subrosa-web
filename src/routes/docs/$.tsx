import { createFileRoute } from "@tanstack/react-router";
import { Documentation, loadDocumentation } from "@/components/site/documentation";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/docs/$")({
  loader: ({ params }) => loadDocumentation("en", params._splat),
  head: ({ loaderData }) =>
    loaderData
      ? pageHead({
          path: loaderData.url,
          title: loaderData.title,
          description: loaderData.description,
          alternatePath: loaderData.alternatePath,
          markdownPath: loaderData.markdownPath,
          type: "article",
        })
      : {},
  component: () => <Documentation data={Route.useLoaderData()} locale="en" />,
});
