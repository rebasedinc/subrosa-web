import { EvilBarChart } from "@/components/evilcharts/charts/recharts-bar-chart";
import type { ChartConfig } from "@/components/evilcharts/ui/recharts-chart";
import type { HeroBenchmarkRow } from "@/lib/hero-benchmarks";

const series = {
  subrosa: { label: "Subrosa", colors: { light: ["var(--chart-1)"], dark: ["var(--chart-1)"] } },
  selected: {
    label: "Selected baseline",
    colors: { light: ["var(--chart-cargo)"], dark: ["var(--chart-cargo)"] },
  },
  baseline: { label: "Baseline", colors: { light: ["var(--chart-5)"], dark: ["var(--chart-5)"] } },
} satisfies ChartConfig;

export default function HeroBars({
  rows,
  max,
  selected,
}: {
  rows: HeroBenchmarkRow[];
  max: number;
  selected: HeroBenchmarkRow["key"];
}) {
  const data = rows.map(({ key, ms }) => ({
    key,
    subrosa: key === "subrosa" ? ms : undefined,
    selected: key === selected ? ms : undefined,
    baseline: key !== "subrosa" && key !== selected ? ms : undefined,
  }));
  return (
    <EvilBarChart
      config={series}
      data={data}
      layout="horizontal"
      stackType="stacked"
      animationType="none"
      barRadius={1.5}
      className="h-full aspect-auto"
      chartProps={{
        accessibilityLayer: false,
        barSize: 12,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <EvilBarChart.XAxis hide domain={[0, max]} />
      <EvilBarChart.YAxis hide width={0} dataKey="key" />
      <EvilBarChart.Bar dataKey="subrosa" />
      <EvilBarChart.Bar dataKey="selected" />
      <EvilBarChart.Bar dataKey="baseline" />
    </EvilBarChart>
  );
}
