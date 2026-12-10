import type { ReactNode } from "react";

export function SitePage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="page-gutter mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 py-16 md:py-24">
      <h1 className="type-display">{title}</h1>
      <div className="type-body flex flex-col items-start gap-4 text-muted-foreground">
        {children}
      </div>
    </main>
  );
}

/** Long-form text pages, such as the privacy policy and terms, set in the docs prose style. */
export function TextPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <main className="page-gutter mx-auto w-full max-w-3xl flex-1 py-16 md:py-24">
      <h1 className="type-display">{title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Last updated {updated}</p>
      <div className="prose mt-10 max-w-none">{children}</div>
    </main>
  );
}
