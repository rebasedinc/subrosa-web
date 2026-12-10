import { useHydrated } from "@tanstack/react-router";
import { Check, RotateCcw, Square } from "lucide-react";
import { lazy, Suspense, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { BenchmarkTool } from "@/lib/hero-benchmark-results";
import {
  benchmarkScale,
  benchmarkToolLabel,
  formatHeroDuration,
  type HeroBenchmarkRow,
} from "@/lib/hero-benchmarks";

const HeroBars = lazy(() => import("./hero-bars"));

function StaticBars({
  rows,
  max,
  selected,
}: {
  rows: HeroBenchmarkRow[];
  max: number;
  selected: BenchmarkTool;
}) {
  return (
    <div className="bench-static-bars">
      {rows.map(({ key, ms }) => (
        <div key={key}>
          <i
            data-tool={key}
            data-selected={key === selected || undefined}
            style={{ width: `${(ms / max) * 100}%` }}
          />
        </div>
      ))}
    </div>
  );
}

export function BenchmarkPlot({
  rows,
  subrosa,
  baseline,
  onCompare,
  phaseControl,
  runner,
  chinese,
}: {
  rows: HeroBenchmarkRow[];
  subrosa: HeroBenchmarkRow;
  baseline: HeroBenchmarkRow;
  onCompare: (tool: BenchmarkTool) => void;
  phaseControl?: ReactNode;
  runner: boolean;
  chinese: boolean;
}) {
  const hydrated = useHydrated();
  const plotId = rows.map(({ key, ms }) => `${key}/${ms}`).join(",");
  const [replay, setReplay] = useState<string | null>(null);
  const playing = replay === plotId;
  const scale = benchmarkScale(Math.max(...rows.map((row) => row.ms)), runner);
  const rate = Math.max(1, 2 ** Math.ceil(Math.log2(scale.max / 4000)));
  const duration = scale.max / rate;
  const fallback = <StaticBars rows={rows} selected={baseline.key} max={scale.max} />;
  useEffect(() => {
    if (!replay) return;
    const stop = () => setReplay(null);
    if (!playing) {
      stop();
      return;
    }
    const timer = window.setTimeout(stop, duration);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    motion.addEventListener("change", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [replay, playing, duration]);
  const measure = runner
    ? chinese
      ? "运行器总用时"
      : "Total runner time"
    : chinese
      ? "实际耗时"
      : "Elapsed time";
  return (
    <figure
      className="bench-figure"
      data-playing={playing || undefined}
      style={{ "--sweep-duration": `${duration}ms` } as CSSProperties}
    >
      <figcaption className="bench-plot-caption">
        {phaseControl ?? <span>{measure}</span>}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="bench-replay"
          onClick={() => setReplay(playing ? null : plotId)}
          aria-label={
            playing
              ? chinese
                ? "停止回放"
                : "Stop replay"
              : chinese
                ? `以 ${rate} 倍速回放计时`
                : runner
                  ? `Trace runner totals at ${rate}× speed`
                  : `Replay timings at ${rate}× speed`
          }
          disabled={!hydrated}
        >
          {playing ? <Square data-icon="inline-start" /> : <RotateCcw data-icon="inline-start" />}
          {playing
            ? chinese
              ? "停止"
              : "Stop"
            : runner
              ? chinese
                ? "演示"
                : "Trace"
              : chinese
                ? "回放"
                : "Replay"}
          {rate > 1 && <span className="bench-rate">{rate}×</span>}
        </Button>
      </figcaption>
      <div
        className="bench-field"
        style={{ "--tick-spacing": `${100 / (scale.ticks.length - 1)}%` } as CSSProperties}
      >
        <div className="bench-plot" style={{ "--lane-count": rows.length } as CSSProperties}>
          <div className="bench-reveal" aria-hidden="true">
            <div className="bench-svg">
              {hydrated ? (
                <Suspense fallback={fallback}>
                  <HeroBars rows={rows} selected={baseline.key} max={scale.max} />
                </Suspense>
              ) : (
                fallback
              )}
            </div>
            <i
              className="bench-finish"
              style={{
                left: `${(100 * subrosa.ms) / scale.max}%`,
                top: `${(100 * (rows.findIndex((row) => row.key === "subrosa") + 0.5)) / rows.length}%`,
              }}
            />
          </div>
          <ToggleGroup
            orientation="vertical"
            className="bench-legend"
            aria-label={chinese ? "选择对比基线" : "Choose a comparison baseline"}
            value={[baseline.key]}
            onValueChange={([key]) => {
              const row = rows.find((entry) => entry.key === key && entry.key !== "subrosa");
              if (row) onCompare(row.key);
            }}
          >
            <dl className="bench-lanes" aria-label={measure}>
              {rows.map(({ key, ms }) => {
                const toolName = benchmarkToolLabel(key, chinese);
                return (
                  <div className="bench-lane" key={key} data-tool={key}>
                    <dt>
                      {key !== "subrosa" && rows.length > 2 ? (
                        <ToggleGroupItem
                          value={key}
                          className="bench-legend-item"
                          aria-label={chinese ? `与 ${toolName} 比较` : `Compare with ${toolName}`}
                          title={chinese ? `与 ${toolName} 比较` : `Compare with ${toolName}`}
                        >
                          <span>
                            <i aria-hidden />
                            {toolName}
                          </span>
                        </ToggleGroupItem>
                      ) : (
                        toolName
                      )}
                    </dt>
                    <dd>
                      {playing && (
                        <Check
                          aria-hidden
                          className="bench-arrival"
                          style={{ animationDelay: `${ms / rate}ms` }}
                        />
                      )}
                      {formatHeroDuration(ms, runner)}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </ToggleGroup>
        </div>
        {playing && <div className="bench-playhead" aria-hidden="true" />}
      </div>
      <div className="bench-axis" aria-hidden="true">
        {scale.ticks.map((label, index) => (
          <span key={index} style={{ left: `${(100 * index) / (scale.ticks.length - 1)}%` }}>
            {label}
            {index === scale.ticks.length - 1 && ` ${scale.unit}`}
          </span>
        ))}
      </div>
    </figure>
  );
}
