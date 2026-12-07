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
