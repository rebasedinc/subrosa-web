import { LogoMark } from "@/components/site/logo";

export function Home() {
  return (
    <main className="page-gutter grid flex-1 place-items-center py-8">
      <h1>
        <LogoMark alt="Subrosa" className="h-[clamp(7rem,25svh,14rem)]" />
      </h1>
    </main>
  );
}
