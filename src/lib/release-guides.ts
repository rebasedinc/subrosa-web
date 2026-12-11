// These routes keep their website titles and take their text from the release.
const published: Record<string, string> = {
  "install.md": "(docs)/install",
  "first-steps.md": "(docs)/quickstart",
  "new-project.md": "(docs)/new-project",
  "concepts/how-subrosa-works.md": "(docs)/concepts/index",
  "concepts/store.md": "(docs)/concepts/store",
  "concepts/reuse.md": "(docs)/concepts/reuse",
  "concepts/admission.md": "(docs)/concepts/admission",
  "concepts/trial-and-import.md": "(docs)/concepts/trial-and-import",
  "concepts/projects-and-locks.md": "(docs)/concepts/projects-and-locks",
  "concepts/toolchains.md": "(docs)/concepts/toolchains",
  "concepts/output.md": "(docs)/concepts/output",
  "concepts/team-store.md": "(docs)/concepts/team-store",
  "concepts/terms.md": "(docs)/concepts/terms",
  "reference/cargo-commands.md": "(docs)/cargo-commands",
  "reference/support.md": "(docs)/reference/support",
  "async-builds.md": "guides/async-builds",
  "export.md": "guides/export",
  "manifest.md": "guides/manifest",
};

export const releaseGuideDirectory = "(docs)/reference/guides";

export function referenceTopic(name: string) {
  return /^reference\/(commands|codes|configuration|environment|manifest-keys)\.md$/.exec(
    name,
  )?.[1];
}

export function guideFile(name: string) {
  const topic = referenceTopic(name);
  if (topic)
    return `(docs)/reference/${topic}${["commands", "codes"].includes(topic) ? "/index" : ""}`;
  return (
    published[name] ??
    `${releaseGuideDirectory}/${name === "README.md" ? "index" : name.slice(0, -3)}`
  );
}

export function guideHref(name: string, hash = "", search = "") {
  const route =
    "/docs/" +
    guideFile(name)
      .replace("(docs)/", "")
      .replace(/\/index$/, "");
  if (name === "reference/commands.md" && /^#sr(?:-[a-z0-9-]+)?$/.test(hash))
    return route + "/" + hash.slice(1) + search;
  if (name === "reference/codes.md") {
    const code = /^#(sr\d{4})(?:-|$)/.exec(hash);
    if (code) return route + "/" + code[1] + search;
  }
  return route + search + hash;
}
