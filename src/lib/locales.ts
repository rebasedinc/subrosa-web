export type SiteLocale = "en" | "zh";

export function localeForPath(path: string): SiteLocale {
  return path === "/zh" || path.startsWith("/zh/") ? "zh" : "en";
}

export const chineseDescription =
  "Subrosa 是一套 Rust 构建系统，支持跨工作树复用构建产物，并协调并发命令。";
export const languageTags = { en: "en", zh: "zh-Hans" } as const;

export const chineseUi = {
  "Close Search(search dialog)(aria-label)": "关闭搜索",
  "Close Sidebar(sidebar)(aria-label)": "关闭侧栏",
  "Collapse Sidebar(sidebar)(aria-label)": "收起侧栏",
  "Copied Anchor Link(heading anchor)(aria-label)": "已复制章节链接",
  "Copied Text(code block)(aria-label)": "已复制",
  "Copy Anchor Link(heading anchor)(aria-label)": "复制章节链接",
  "Copy Text(code block)(aria-label)": "复制代码",
  "Hide Sidebar(sidebar)": "隐藏侧栏",
  "Layout Tab(layout tab trigger)": "切换文档栏目",
  "Next Page(pagination)": "下一页",
  "No Headings(table of contents)": "此页没有小节",
  "No results found(search dialog)": "未找到结果",
  "On this page(table of contents)": "本页目录",
  "Open Search(search trigger)(aria-label)": "打开搜索",
  "Open Sidebar(sidebar)(aria-label)": "打开侧栏",
  "Previous Page(pagination)": "上一页",
  "Search failed(search dialog)": "搜索失败，请稍后重试",
  "Search failed, showing results for {query}(search dialog)":
    "搜索失败，当前显示「{query}」的结果",
  "Search(search dialog)": "搜索文档…",
  "Search(search trigger)": "搜索",
  "Show Sidebar(sidebar)": "显示侧栏",
  "Skip to Content(skip link)": "跳到正文",
  "Table of Contents(inline table of contents)": "目录",
  "Toggle Menu(mobile menu)(aria-label)": "切换菜单",
  displayName: "简体中文",
};
