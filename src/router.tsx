import { createRouter, useLocation, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect } from "react";
import { buttonVariants } from "@/components/ui/button";
import { localeForPath } from "@/lib/locales";
import { routeTree } from "./routeTree.gen";

const moduleLoadError =
  /failed to fetch dynamically imported module|importing a module script failed|error loading dynamically imported module|unable to preload css|loading chunk .* failed/i;

function PageLoadError({ error }: ErrorComponentProps) {
  const url = useLocation({ select: (location) => location.href });
  const chinese = localeForPath(url) === "zh";

  useEffect(() => {
    if (!(error instanceof Error) || !moduleLoadError.test(error.message)) return;

    // An open tab may still reference an asset from a previous deployment.
    // Retry once, then leave the reload control available if the error persists.
    try {
      const key = `subrosa:asset-reload:${url}`;
      const previous = Number(sessionStorage.getItem(key) ?? 0);
      const now = Date.now();
      if (now - previous < 30_000) return;
      sessionStorage.setItem(key, String(now));
      window.location.reload();
    } catch {
      // The manual reload control also works when session storage is unavailable.
    }
  }, [error, url]);

  return (
    <main className="page-gutter mx-auto flex w-full max-w-3xl flex-1 flex-col items-start gap-3 py-16">
      <h1 className="type-title">{chinese ? "页面加载失败" : "This page couldn’t load"}</h1>
      <p className="text-muted-foreground">
        {chinese
          ? "重新加载可获取网站的最新版本。"
          : "Reload the page to fetch the latest version."}
      </p>
      <button
        type="button"
        className={buttonVariants({ variant: "outline" })}
        onClick={() => window.location.reload()}
      >
        {chinese ? "重新加载" : "Reload page"}
      </button>
    </main>
  );
}

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    defaultErrorComponent: PageLoadError,
    defaultNotFoundComponent: () => (
      <main>
        <h1>Page not found</h1>
        <a href="/">Home</a>
      </main>
    ),
  });
}
