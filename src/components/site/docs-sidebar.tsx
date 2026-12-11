import { usePathname } from "fumadocs-core/framework";
import type * as PageTree from "fumadocs-core/page-tree";
import * as Base from "fumadocs-ui/components/sidebar/base";
import { useTreePath } from "fumadocs-ui/contexts/tree";
import {
  Archive,
  ArrowLeftRight,
  BookOpen,
  Bot,
  BookA,
  Boxes,
  Braces,
  ChartColumn,
  CircleCheck,
  ClipboardCheck,
  Code,
  Container,
  Cpu,
  Database,
  Download,
  FileCode2,
  FilePlus2,
  FileText,
  FlaskConical,
  Gauge,
  GitBranch,
  Hammer,
  KeyRound,
  Library,
  LifeBuoy,
  Lightbulb,
  ListChecks,
  LogIn,
  LogOut,
  Lock,
  type LucideIcon,
  Play,
  Recycle,
  Rocket,
  Ruler,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  SquareTerminal,
  Stethoscope,
  Terminal,
  Timer,
  TriangleAlert,
  Variable,
  Workflow,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import type { SiteLocale } from "@/lib/locales";

/** A page, a folder kept whole (by its index URL), or a plain link. */
type Entry = { url: string; icon: LucideIcon; label?: string; folder?: true; link?: true };
type Section = { title: [en: string, zh: string]; icon: LucideIcon; open?: true; entries: Entry[] };

// The sidebar, after the Better Auth docs: collapsible sections with icons. Labels override long page
// titles in English only. A page that no entry names stays out of the sidebar but keeps its URL.
const sections: Section[] = [
  {
    title: ["Getting started", "开始使用"],
    icon: Rocket,
    open: true,
    entries: [
      { url: "/docs", icon: BookOpen },
      { url: "/docs/install", icon: Download },
      { url: "/docs/quickstart", icon: Play },
      { url: "/docs/new-project", icon: FilePlus2 },
      { url: "/docs/cargo-commands", icon: ArrowLeftRight },
    ],
  },
  {
    title: ["Concepts", "概念"],
    icon: Lightbulb,
    entries: [
      { url: "/docs/concepts", icon: Boxes },
      { url: "/docs/concepts/store", icon: Database },
      { url: "/docs/concepts/reuse", icon: Recycle },
      { url: "/docs/concepts/admission", icon: Cpu },
      { url: "/docs/concepts/trial-and-import", icon: ArrowLeftRight },
      { url: "/docs/concepts/projects-and-locks", icon: Lock },
      { url: "/docs/concepts/toolchains", icon: Wrench },
      { url: "/docs/concepts/output", icon: Braces },
      { url: "/docs/concepts/team-store", icon: Share2 },
      { url: "/docs/concepts/terms", icon: BookA },
    ],
  },
  {
    title: ["Development", "开发"],
    icon: SquareTerminal,
    entries: [
      { url: "/docs/development", icon: Hammer },
      { url: "/docs/development#testing", icon: FlaskConical },
      { url: "/docs/guides/parallel-work", icon: GitBranch },
      { url: "/docs/guides/editors", icon: Code },
      { url: "/docs/guides/toolchains", icon: Wrench, label: "Pin Rust" },
      { url: "/docs/guides/async-builds", icon: Timer },
    ],
  },
  {
    title: ["Migration", "迁移"],
    icon: ArrowLeftRight,
    entries: [
      { url: "/docs/guides/migrate", icon: LogIn },
      { url: "/docs/guides/manifest", icon: FileCode2, label: "Native manifest" },
      { url: "/docs/guides/export", icon: LogOut },
    ],
  },
  {
    title: ["CI and teams", "CI 与团队"],
    icon: Workflow,
    entries: [
      { url: "/docs/guides/ci", icon: CircleCheck },
      { url: "/docs/guides/dependency-policy", icon: ShieldCheck, label: "Dependency policy" },
      { url: "/docs/guides/team-cache", icon: Share2, label: "Team cache" },
      { url: "/docs/guides/containers", icon: Container },
    ],
  },
  {
    title: ["Coding agents", "编程智能体"],
    icon: Sparkles,
    entries: [
      { url: "/docs/guides/agents", icon: Bot },
      { url: "/docs/reference/guides/agent-workflows", icon: Braces, label: "Agent protocol" },
      { url: "/llms.txt", icon: FileText, label: "llms.txt", link: true },
      { url: "/llms-full.txt", icon: FileText, label: "llms-full.txt", link: true },
    ],
  },
  {
    title: ["Reference", "参考"],
    icon: Library,
    entries: [
      { url: "/docs/reference/commands", icon: Terminal, folder: true },
      { url: "/docs/reference/codes", icon: TriangleAlert, folder: true },
      { url: "/docs/reference/manifest-keys", icon: KeyRound },
      { url: "/docs/reference/configuration", icon: Settings },
      { url: "/docs/reference/environment", icon: Variable },
      { url: "/docs/reference/support", icon: ListChecks },
      { url: "/docs/reference/guides", icon: BookOpen, label: "Release guides", folder: true },
    ],
  },
  {
    title: ["Help", "帮助"],
    icon: LifeBuoy,
    entries: [
      { url: "/docs/troubleshooting", icon: Stethoscope },
      { url: "/docs/support", icon: ClipboardCheck, label: "Evaluation checklist" },
    ],
  },
  {
    title: ["Benchmarks", "性能基准"],
    icon: Gauge,
    entries: [
      { url: "/docs/benchmarks", icon: ChartColumn, label: "Overview" },
      { url: "/docs/benchmarks/methodology", icon: Ruler },
      { url: "/docs/benchmarks/macos-arm64", icon: Cpu },
      { url: "/docs/benchmarks/linux-x64", icon: Cpu },
      { url: "/docs/benchmarks/linux-arm64", icon: Cpu },
      { url: "/docs/benchmarks/windows-x64", icon: Cpu },
      { url: "/docs/benchmarks/archive", icon: Archive, folder: true },
    ],
  },
];

/** Regroups the generated page tree into the sidebar sections. */
export function groupPageTree(tree: PageTree.Root, locale: SiteLocale): PageTree.Root {
  const prefix = locale === "zh" ? "/zh" : "";
  const pages = new Map<string, PageTree.Item>();
  const folders = new Map<string, PageTree.Folder>();
  const visit = (nodes: PageTree.Node[]) => {
    for (const node of nodes) {
      if (node.type === "page") pages.set(node.url, node);
      if (node.type !== "folder") continue;
      if (node.index) {
        pages.set(node.index.url, node.index);
        folders.set(node.index.url, node);
      }
      visit(node.children);
    }
  };
  visit(tree.children);

  const englishReferences: Record<string, string> = {
    "/docs/reference/commands": "命令",
    "/docs/reference/codes": "诊断码",
    "/docs/reference/manifest-keys": "清单键",
    "/docs/reference/configuration": "机器配置",
    "/docs/reference/environment": "环境变量",
    "/docs/reference/support": "支持范围",
    "/docs/reference/guides": "发布指南",
    "/docs/reference/guides/agent-workflows": "智能体协议",
  };

  const children = sections.map((section, index): PageTree.Folder => ({
    $id: `section-${index}`,
    type: "folder",
    name: section.title[locale === "zh" ? 1 : 0],
    icon: <section.icon />,
    defaultOpen: section.open,
    children: section.entries.flatMap((entry): PageTree.Node[] => {
      const icon = <entry.icon />;
      const name = (fallback: ReactNode) => (locale === "en" && entry.label) || fallback;
      if (entry.link)
        return [{ type: "page", name: entry.label ?? entry.url, url: entry.url, icon }];
      const url = prefix + entry.url;
      if (locale === "zh" && englishReferences[entry.url] && !pages.has(url))
        return [
          { type: "page", name: englishReferences[entry.url] + "（英文）", url: entry.url, icon },
        ];
      if (entry.folder) {
        const folder = folders.get(url);
        return folder ? [{ ...folder, name: name(folder.name), icon }] : [];
      }
      const page = pages.get(url);
      return page ? [{ ...page, name: name(page.name), icon }] : [];
    }),
  }));
  return { ...tree, children: children.filter((section) => section.children.length > 0) };
}

function isActive(url: string, pathname: string) {
  const strip = (path: string) => path.replace(/\/$/, "");
  return strip(url) === strip(pathname);
}

/** A page row. */
function SidebarPage({ item }: { item: PageTree.Item }) {
  const pathname = usePathname();
  return (
    <Base.SidebarItem
      href={item.url}
      external={item.external}
      active={isActive(item.url, pathname)}
      icon={item.icon}
      className="docs-nav-item"
    >
      {item.name}
    </Base.SidebarItem>
  );
}

/** A top-level section, or a folder inside one, such as Commands. */
function SidebarSection({ item, children }: { item: PageTree.Folder; children: ReactNode }) {
  const depth = Base.useFolderDepth();
  const pathname = usePathname();
  const active = useTreePath().includes(item);
  const label = (
    <>
      {item.icon}
      <span className="truncate">{item.name}</span>
    </>
  );
  return (
    <Base.SidebarFolder
      defaultOpen={item.defaultOpen}
      collapsible={item.collapsible}
      active={active}
      className={depth === 0 ? "docs-nav-section" : "docs-nav-folder"}
    >
      {item.index ? (
        <Base.SidebarFolderLink
          href={item.index.url}
          active={isActive(item.index.url, pathname)}
          className="docs-nav-item"
        >
          {label}
        </Base.SidebarFolderLink>
      ) : (
        <Base.SidebarFolderTrigger
          className={depth === 0 ? "docs-nav-section-trigger" : "docs-nav-item"}
        >
          {label}
        </Base.SidebarFolderTrigger>
      )}
      <Base.SidebarFolderContent className={depth === 0 ? undefined : "docs-nav-nested"}>
        <div className="docs-nav-list">{children}</div>
      </Base.SidebarFolderContent>
    </Base.SidebarFolder>
  );
}

export const sidebarComponents = { Item: SidebarPage, Folder: SidebarSection };
