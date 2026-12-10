import { Info } from "lucide-react";
import { useId, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { BenchmarkTool } from "@/lib/hero-benchmark-results";
import {
  benchmarkToolLabel,
  formatHeroDuration,
  type HeroBenchmark,
  type HeroBenchmarkRow,
  type ResourceKey,
} from "@/lib/hero-benchmarks";

const metrics = {
  cpuMs: ["CPU time", "CPU 时间"],
  memoryMiB: ["Peak memory", "峰值内存"],
  diskMiB: ["Allocated disk", "磁盘分配量"],
  writesMiB: ["Device writes", "设备写入量"],
} as const;
const keys = Object.keys(metrics) as ResourceKey[];
const sizes = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
function reading(key: ResourceKey, value: number) {
  if (key === "cpuMs") return formatHeroDuration(value, false, true);
  return `${value > 0 && value < 0.1 ? "<0.1" : sizes.format(value)} MiB`;
}

export function ResourceComparison({
  readings,
  baselines,
  selected,
  chinese,
}: {
  readings: HeroBenchmark["resources"];
  baselines: HeroBenchmarkRow[];
  selected: BenchmarkTool;
  chinese: boolean;
}) {
  const title = useId();
  const ours = readings.subrosa;
  if (!ours) return null;
  const available = baselines.filter(({ key }) =>
    keys.some((metric) => ours[metric] !== undefined && readings[key]?.[metric] !== undefined),
  );
  const baseline = available.find((row) => row.key === selected) ?? available[0];
  if (!baseline) return null;
  const name = benchmarkToolLabel(baseline.key, chinese);
  const their = readings[baseline.key];
  const rows = keys.flatMap((key) => {
    const a = ours[key],
      b = their?.[key];
    return a === undefined || b === undefined ? [] : [{ key, a, b }];
  });
  return (
    <table
      className="bench-resources"
      aria-label={
        chinese ? `Subrosa 与 ${name} 的资源用量` : `Resource use for Subrosa and ${name}`
      }
    >
      <thead>
        <tr>
          <th scope="col">
            <Popover>
              <PopoverTrigger
                openOnHover
                delay={180}
                render={<Button variant="ghost" size="sm" className="bench-info" />}
              >
                {chinese ? "资源用量" : "Resources"} <Info aria-hidden />
              </PopoverTrigger>
              <PopoverContent
                align="start"
                side="top"
                className="bench-resource-note"
                aria-labelledby={title}
              >
                <strong id={title}>{chinese ? "同一轮测量" : "From the same run"}</strong>
                <p>
                  {chinese
                    ? "每行单独从零起算。CPU 时间按核累加，峰值内存取自所测进程。独立缓存服务的 CPU 和内存未计入，因此仅比较计数范围相同的配置。"
                    : "Each row starts at zero and has its own scale. CPU time adds across cores. Peak memory covers the measured processes. CPU and memory comparisons use setups with comparable counters."}
                </p>
                {rows.some(({ key }) => key === "writesMiB") && (
                  <p>
                    {chinese
                      ? "设备写入量统计命令运行期间主机设备的写入，可能包括后台活动。"
                      : "Device writes cover the host during the command and can include background activity."}
                  </p>
                )}
                {rows.some(({ key }) => key === "diskMiB") && (
                  <p>
                    {chinese
                      ? "磁盘分配量是运行后文件实际占用的空间。"
                      : "Allocated disk counts the filesystem blocks occupied after the builds."}
                  </p>
                )}
              </PopoverContent>
            </Popover>
          </th>
          <td className="bench-track-cell" />
          <th scope="col" className="bench-ours">
            <i aria-hidden />
            Subrosa
          </th>
          <th scope="col" className="bench-theirs">
            <i aria-hidden />
            {name}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, a, b }) => {
          const max = Math.max(a, b) || 1;
          return (
            <tr key={key}>
              <th scope="row">{metrics[key][chinese ? 1 : 0]}</th>
              <td className="bench-track-cell" aria-hidden="true">
                <div
                  className="bench-pair-track"
                  style={{ "--ours": a / max, "--theirs": b / max } as CSSProperties}
                >
                  <i className="bench-peer-dot" />
                  <i className="bench-own-dot" />
                </div>
              </td>
              <td>{reading(key, a)}</td>
              <td>{reading(key, b)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
