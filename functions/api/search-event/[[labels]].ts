import { validSearchLabels } from "../../../src/lib/search-analytics";
import { site } from "../../../src/lib/site";

type Context = {
  request: Request;
  params: { labels?: string | string[] };
  env: { SEARCH_EVENTS: { writeDataPoint(point: { blobs: string[] }): void } };
};

export function onRequest({ request, params, env }: Context) {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }
  const url = new URL(request.url);
  if (url.origin !== site.url || request.headers.get("Origin") !== url.origin) {
    return new Response(null, { status: 403 });
  }
  if (url.search || !validSearchLabels(params.labels)) return new Response(null, { status: 400 });

  env.SEARCH_EVENTS.writeDataPoint({ blobs: params.labels });
  return new Response(null, { status: 204 });
}
