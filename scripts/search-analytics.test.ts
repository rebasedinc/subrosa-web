import { expect, test } from "bun:test";
import { searchEventPaths, searchTopic } from "../src/lib/search-analytics";

test("search terms stay on the device, including unrecognized and mixed queries", () => {
  expect(searchTopic("sr build --private-argument")).toBe("build");
  expect(searchTopic("项目的构建缓存")).toBe("cache");
  expect(searchTopic("person@example.com")).toBe("other");
});

test("the traffic report only reads the public event paths that resolve to the static marker", async () => {
  const paths = searchEventPaths();
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths).toContain("/api/search-event/zh/install/selected");
  expect(paths).toContain("/api/search-event/en/other/empty");
  expect(paths).not.toContain("/api/search-event/en/private-term/results");
  const rules = await Bun.file(new URL("../public/_redirects", import.meta.url)).text();
  expect(rules).toContain(
    "/api/search-event/:language/:topic/:outcome /api/search-event/ok.txt 200",
  );
  expect(
    await Bun.file(new URL("../public/api/search-event/ok.txt", import.meta.url)).exists(),
  ).toBe(true);
});
