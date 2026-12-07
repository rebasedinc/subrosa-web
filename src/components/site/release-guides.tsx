import { useI18n } from "fumadocs-ui/contexts/i18n";
import release from "../../../content/release.json";
import { site } from "@/lib/site";

export function ReleaseGuides() {
  const zh = useI18n().locale === "zh";
  if (!release.tag) return null;
  return (
    <details>
      <summary>
        {zh ? "此发行版的完整指南（英文）" : "Complete guides for this release"} · {release.tag}
      </summary>
      <ul>
        {(release.guides as string[]).map((path) => (
          <li key={path}>
            <a href={`${site.repo}/blob/${release.revision}/${path}`} hrefLang="en">
              {path.replace("docs/guides/", "")}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
