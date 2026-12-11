import { expect, test } from "bun:test";
import { onRequest } from "../functions/api/search-event/[[labels]]";
import { searchTopic } from "../src/lib/search-analytics";

const origin = "https://subrosa.sh";
function submit(labels: string[], method = "POST", from = origin, host = origin) {
  const points: string[][] = [];
  const response = onRequest({
    request: new Request(`${host}/api/search-event/${labels.join("/")}`, {
      method,
      headers: { Origin: from },
    }),
    params: { labels },
    env: { SEARCH_EVENTS: { writeDataPoint: ({ blobs }) => points.push(blobs) } },
  });
  return { status: response.status, points };
}

test("search terms stay on the device, including unrecognized and mixed queries", () => {
  expect(searchTopic("sr build --private-argument")).toBe("build");
  expect(searchTopic("项目的构建缓存")).toBe("cache");
  expect(searchTopic("person@example.com")).toBe("other");
});

test("the collector accepts only known search labels from the public site", () => {
  const labels = ["zh", "install", "selected"];
  expect(submit(labels)).toEqual({ status: 204, points: [labels] });
  for (const bad of [
    [],
    ["zh", "toString", "results"],
    ["en", "private-term", "empty"],
    [...labels, "extra"],
  ]) {
    expect(submit(bad)).toEqual({ status: 400, points: [] });
  }
  expect(submit(labels, "GET").status).toBe(405);
  expect(submit(labels, "POST", "https://example.org").status).toBe(403);
  expect(submit(labels, "POST", "https://preview.example", "https://preview.example").status).toBe(
    403,
  );
});
