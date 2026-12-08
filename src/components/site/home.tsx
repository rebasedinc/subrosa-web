import { LogoMark } from "@/components/site/logo";

export function Home({ chinese = false }: { chinese?: boolean }) {
  return (
    <main className="page-gutter grid flex-1 place-items-center py-8">
      <div className="relative">
        <h1>
          <LogoMark alt="Subrosa" className="h-[clamp(7rem,25svh,14rem)]" />
        </h1>
        <a
          className="absolute inset-x-0 top-full mt-8 text-center text-sm whitespace-nowrap text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          href={chinese ? "/zh/docs/guides/agents" : "/docs/guides/agents"}
        >
          {chinese ? "与编程智能体一起使用" : "Use with coding agents"}
        </a>
      </div>
    </main>
  );
}
