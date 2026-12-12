import { useI18n } from "fumadocs-ui/contexts/i18n";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { coverage } from "@/lib/benchmark-report";
import report from "../../../content/benchmark-report.json";
import release from "../../../content/release.json";
import { platformLabel } from "@/lib/platforms";
import { site } from "@/lib/site";

function Measurements({ labels, rows }: { labels: string[]; rows: string[][] }) {
  return (
    <div className="not-prose my-3 min-w-0 rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            {labels.map((label) => (
              <TableHead key={label} scope="col">
                {label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.join("|")}>
              {row.map((cell, index) => (
                <TableCell key={index} className="tabular-nums">
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function DailyBenchmarks({ hostName }: { hostName?: string }) {
  const hosts = hostName
    ? report.platforms.filter((host) => host.name === hostName)
    : report.platforms;
  const zh = useI18n().locale === "zh";
  const columns = zh
    ? [
        "工作流",
        "测量项目",
        "对比工具",
        "配对数",
        "耗时（秒）",
        "CPU 时间（秒）",
        "峰值内存（MiB）",
        coverage ? "耗时比较" : "设备写入（MiB）",
      ]
    : [
        "Workflow",
        "Measurement",
        "Comparison tool",
        "Pairs",
        "Wall (s)",
        "CPU (s)",
        "Peak memory (MiB)",
        coverage ? "Wall time result" : "Device writes (MiB)",
      ];
  const disk = zh
    ? ["磁盘用量", "对比工具", "逻辑大小（MiB）", "分配大小（MiB）"]
    : ["Retained files", "Comparison tool", "Logical size (MiB)", "Allocated size (MiB)"];
  const hardware = zh
    ? ["系统", "硬件", "逻辑 CPU 数", "内存", "测试所用 CPU"]
    : ["Host", "Hardware", "Logical CPUs", "Installed memory", "Benchmark CPU allocation"];
  const reports = [
    ["resolution", zh ? "crates.io 解析率" : "crates.io resolution"],
    ["compatibility", zh ? "前 1,000 个 crate 的构建结果" : "Top 1,000 crate builds"],

    ["bun", zh ? "Bun 迁移" : "Bun migration"],
  ];
  if (hostName && (!coverage || !hosts.length)) return null;
  return (
    <section>
      <p>
        {report.date} · {report.version} ·{" "}
        <a href="/benchmark-data.json" download>
          {zh ? "下载图表数据（JSON）" : "Download chart data (JSON)"}
        </a>
      </p>
      <p>
        {coverage
          ? zh
            ? "每组数据依次列出对比工具和 Subrosa。保留文件大小与磁盘写入量不同。破折号表示读数不可用。"
            : "Each pair lists the comparison tool first and Subrosa second. Disk figures measure retained files. A dash marks an unavailable reading."
          : zh
            ? "每组数据依次列出对比工具和 Subrosa。设备写入量是整台主机的计数。单次配对仅代表一次观测。"
            : "Each pair lists the comparison tool first and Subrosa second. Device writes cover the whole host. A single pair is one observation."}
      </p>
      {!hostName && report.machines.length > 0 && (
        <Measurements labels={hardware} rows={report.machines} />
      )}
      {hosts.map((host) => (
        <details
          open={!!hostName}
          key={host.name}
          className="not-prose my-2 max-w-full min-w-0 rounded-lg border border-border px-3"
        >
          <summary className="cursor-pointer py-2.5 text-sm font-medium">
            {platformLabel(host.name)}
          </summary>
          {host.samples.length ? (
            <Measurements labels={columns} rows={host.samples} />
          ) : (
            <p>
              {zh
                ? "在时限内没有完成配对测量。"
                : "The time limit expired before a pair completed."}
            </p>
          )}
          {host.disk.length > 0 && <Measurements labels={disk} rows={host.disk} />}
        </details>
      ))}
      {!hostName && release.revision && (
        <ul>
          {reports.map(([path, title]) => (
            <li key={path}>
              <a
                href={`${site.repo}/blob/${release.tag}/benchmarks/${path === "README.md" ? path : path + "/README.md"}`}
              >
                {title}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
