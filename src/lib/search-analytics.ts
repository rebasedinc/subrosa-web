import { site } from "./site";

// Only these public topic labels leave the search dialog. The query stays in the browser.
const topics = {
  install: /\b(?:install(?:ation)?|download|update|upgrade)\b|安装|下载|升级/i,
  benchmarks: /\b(?:bench(?:mark)?s?|performance)\b|基准|性能/i,
  worktrees: /\b(?:worktrees?|parallel|concurrent)\b|工作树|并行|并发/i,
  cache: /\b(?:cache|caching|store|reuse)\b|缓存|存储|复用/i,
  dependencies: /\b(?:dependenc(?:y|ies)|lockfile|manifest|resolver)\b|依赖|清单|锁文件/i,
  toolchains: /\b(?:toolchains?|rustup)\b|工具链/i,
  testing: /\b(?:tests?|testing|coverage|nextest)\b|测试|覆盖率/i,
  ci: /\b(?:ci|pipeline|actions)\b|持续集成/i,
  diagnostics: /\b(?:sr\d{4}|diagnostics?|errors?|troubleshooting)\b|诊断|错误|排查/i,
  build: /\b(?:build|compile|check)\b|构建|编译|检查/i,
};

const outcomes = ["results", "empty", "selected"] as const;
type Outcome = (typeof outcomes)[number];

export function searchTopic(query: string) {
  return Object.entries(topics).find(([, pattern]) => pattern.test(query))?.[0] ?? "other";
}

function eventPath(language: string, topic: string, outcome: Outcome) {
  return `/api/search-event/${language}/${topic}/${outcome}`;
}

export function searchEventPaths() {
  return ["en", "zh"].flatMap((language) =>
    [...Object.keys(topics), "other"].flatMap((topic) =>
      outcomes.map((outcome) => eventPath(language, topic, outcome)),
    ),
  );
}

export function recordSearch(query: string, locale: string, outcome: Outcome) {
  if (location.origin !== site.url || navigator.doNotTrack === "1") return;
  const language = locale === "zh" ? "zh" : "en";
  void fetch(eventPath(language, searchTopic(query), outcome), {
    method: "HEAD",
    mode: "same-origin",
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
  }).catch(() => {});
}
