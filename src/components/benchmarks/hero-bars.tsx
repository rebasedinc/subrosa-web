import { EvilBarChart } from "@/components/evilcharts/charts/recharts-bar-chart";
import type { ChartConfig } from "@/components/evilcharts/ui/recharts-chart";
import type { HeroBenchmarkRow } from "@/lib/hero-benchmarks";

const config = {
  subrosa: { label: "Subrosa", colors: { light: ["var(--chart-1)"], dark: ["var(--chart-1)"] } },
  baseline: {
    label: "Baseline",
    colors: { light: ["var(--muted-foreground)"], dark: ["var(--muted-foreground)"] },
  },
} satisfies ChartConfig;

export default function HeroBars({ rows, max }: { rows: HeroBenchmarkRow[]; max: number }) {
  const data = rows.map(({ key, ms }) => ({
    key,
    subrosa: key === "subrosa" ? ms : undefined,
    baseline: key !== "subrosa" ? ms : undefined,
  }));
  return (
    <EvilBarChart
      config={config}
      data={data}
      layout="horizontal"
      stackType="stacked"
      animationType="none"
      barRadius={2}
      className="h-full aspect-auto"
      chartProps={{
        accessibilityLayer: false,
        barSize: 10,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <EvilBarChart.XAxis hide domain={[0, max]} />
      <EvilBarChart.YAxis hide dataKey="key" />
      <EvilBarChart.Bar dataKey="subrosa" />
      <EvilBarChart.Bar dataKey="baseline" />
    </EvilBarChart>
  );
}
