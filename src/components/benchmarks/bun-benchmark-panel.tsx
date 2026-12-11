import { ArrowRight, ArrowUpRight, Check, CircuitBoard, Package, Terminal } from "lucide-react";
import { useId, useState } from "react";
import bun from "../../../content/bun-workspace.json";
import { buttonVariants } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const stages = {
  histogramEdit: ["Edit histogram", "修改直方图"],
  codecEdit: ["Break HPACK", "引入错误"],
  fixFailedOnly: ["Retest fix", "复测修复"],
} as const;

type Stage = keyof typeof stages;
const stageKeys = Object.keys(stages) as Stage[];
const { trial, roundTrip } = bun;
const marks = {
  P: ["passed", "通过"],
  R: ["reused", "复用"],
  F: ["failed", "失败"],
  "-": ["filtered", "已筛除"],
} as const;

function BunEditLoop({ chinese }: { chinese: boolean }) {
  const [stage, setStage] = useState<Stage>("histogramEdit");
  const lang = chinese ? 1 : 0;
  const observed = trial.phases[stage];
  const reused = stage === "histogramEdit";
  const fixed = stage === "fixFailedOnly";
  const total = bun.caseNames.length;
  const legend = (Object.keys(marks) as (keyof typeof marks)[])
    .map((key) => ({
      key,
      label: marks[key][lang],
      count: observed.marks.split(key).length - 1,
    }))
    .filter(({ count }) => count > 0);
  return (
    <>
      <div className="bench-readouts">
        <div className="bench-primary">
          <span className="bench-measure-label">
            {reused
              ? chinese
                ? "复用的通过结果"
                : "Passes reused"
              : chinese
                ? "实际执行的测试"
                : "Tests executed"}
          </span>
          <strong className="bench-number">
            {reused ? observed.reused : observed.executed}
            <small>/{total}</small>
          </strong>
        </div>
        <div className="bench-baseline">
          <span className="bench-relative">
            {reused
              ? chinese
                ? "实际执行"
                : "Tests executed"
              : fixed
                ? chinese
                  ? "已筛除"
                  : "Filtered out"
                : chinese
                  ? "发现失败"
                  : "Failures found"}
          </span>
          <strong>
            {reused ? observed.executed : fixed ? observed.filtered : observed.failed}
          </strong>
        </div>
      </div>
      <div className="bun-suite">
        <ToggleGroup
          className="bench-phases bun-stages"
          aria-label={chinese ? "贡献者工作流步骤" : "Contributor workflow step"}
          value={[stage]}
          onValueChange={([next]) => {
            if (stageKeys.includes(next as Stage)) setStage(next as Stage);
          }}
        >
          {stageKeys.map((key) => (
            <ToggleGroupItem key={key} value={key}>
              {stages[key][lang]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <figure>
          <figcaption>
            <span>{chinese ? "HPACK 测试用例" : "HPACK codec tests"}</span>
            <span>
              {total} {chinese ? "个用例" : "cases"}
            </span>
          </figcaption>
          <div key={stage} className="bun-case-grid" aria-hidden="true">
            {bun.caseNames.map((name, i) => (
              <span key={name} className="bun-case" data-mark={observed.marks[i]} />
            ))}
          </div>
          <div className="bun-legend" aria-live="polite" aria-atomic="true">
            {legend.map(({ key, label, count }) => (
              <span key={key}>
                <i className="bun-case" data-mark={key} aria-hidden />
                {count} {label}
              </span>
            ))}
          </div>
        </figure>
      </div>
      <div className="bun-command">
        <Terminal aria-hidden />
        <code>
          {trial.command}
          {fixed && (
            <>
              {" "}
              <span className="whitespace-nowrap">--failed</span>
            </>
          )}
        </code>
      </div>
      <p className="bun-observation">
        {reused ? (
          <>
            <code>src/histogram/lib.rs</code> · <code>CHUNK_LEN</code> 512 → 256
          </>
        ) : (
          <>
            <code>{trial.edits.codec.case}</code>
            <span>
              {fixed
                ? chinese
                  ? "修复后通过。"
                  : "Passed after the fix."
                : chinese
                  ? "Cargo 也报告了此失败。"
                  : "Cargo reported the same failure."}
            </span>
          </>
        )}
      </p>
    </>
  );
}

function BunRoundTrip({ chinese }: { chinese: boolean }) {
  const checkpoints = [
    { label: "Cargo", passes: roundTrip.codecPasses.originalCargo },
    { label: "Subrosa", passes: roundTrip.codecPasses.subrosa },
    {
      label: chinese ? "导出至 Cargo" : "Exported Cargo",
      passes: roundTrip.codecPasses.exportedCargo,
    },
  ];
  const { original, exported } = roundTrip.runtime;
  const { requirements } = roundTrip;
  return (
    <>
      <div className="bench-readouts">
        <div className="bench-primary">
          <span className="bench-measure-label">
            {chinese ? "工作区成员" : "Workspace members"}
          </span>
          <strong className="bench-number">{roundTrip.members}</strong>
        </div>
        <div className="bench-baseline">
          <span className="bench-relative">
            {chinese ? "已解析的依赖图节点" : "Resolved graph nodes"}
          </span>
          <strong>{roundTrip.resolvedNodes}</strong>
        </div>
      </div>
      <ol
        className="bun-trip"
        aria-label={chinese ? "每个阶段的 HPACK 测试" : "HPACK tests at each stage"}
      >
        {checkpoints.map(({ label, passes }, i) => (
          <li key={label}>
            <span>
              {label}
              {i < checkpoints.length - 1 && <ArrowRight aria-hidden />}
            </span>
            <strong>
              <Check aria-hidden />
              {passes} {chinese ? "通过" : "passed"}
            </strong>
          </li>
        ))}
      </ol>
      <dl className="bun-checklist">
        <div>
          <dt>Cargo.lock</dt>
          <dd>
            {roundTrip.lockOriginalSha256 === roundTrip.lockExportedSha256
              ? chinese
                ? "逐字节相同"
                : "Byte-identical"
              : chinese
                ? "有变更"
                : "Changed"}
          </dd>
        </div>
        <div>
          <dt>{chinese ? "原版 Bun 运行时" : "Original Bun runtime"}</dt>
          <dd>
            {original.pass} {chinese ? "通过" : "passed"} · {original.skip}{" "}
            {chinese ? "跳过" : "skipped"}
          </dd>
        </div>
        <div>
          <dt>{chinese ? "导出后的 Bun 运行时" : "Exported Bun runtime"}</dt>
          <dd>
            {exported.pass} {chinese ? "通过" : "passed"} · {exported.skip}{" "}
            {chinese ? "跳过" : "skipped"}
          </dd>
        </div>
        <div>
          <dt>{chinese ? "需复核的路径依赖约束" : "Path requirements to review"}</dt>
          <dd>
            {requirements.changed.toLocaleString(chinese ? "zh-CN" : "en-US")} ·{" "}
            {requirements.packages} {chinese ? "个包" : "packages"}
          </dd>
        </div>
      </dl>
    </>
  );
}

export function BunBenchmarkPanel({ chinese }: { chinese: boolean }) {
  const [mode, setMode] = useState<"edit" | "export">("edit");
  const heading = useId();
  const editing = mode === "edit";
  const method = (chinese ? "/zh" : "") + "/docs/benchmarks/methodology#hero-bun";
  return (
    <>
      <CardContent className="bench-content bun-content" aria-labelledby={heading}>
        <div className="bun-context-line">
          <span className="bench-project">
            <Package aria-hidden />
            Bun · {chinese ? "发布前迁移研究" : "Pre-release migration study"}{" "}
            <span className="bench-condition">
              ·{" "}
              {editing
                ? chinese
                  ? "现有 Cargo 工作区"
                  : "existing Cargo checkout"
                : chinese
                  ? "Rust 工作区"
                  : "Rust workspace"}
            </span>
          </span>
          <ToggleGroup
            className="bench-phases"
            aria-label={chinese ? "Bun 工作流" : "Bun workflow"}
            value={[mode]}
            onValueChange={([next]) => {
              if (next === "edit" || next === "export") setMode(next);
            }}
          >
            <ToggleGroupItem value="edit">{chinese ? "修改与测试" : "Edit & test"}</ToggleGroupItem>
            <ToggleGroupItem value="export">
              {chinese ? "返回 Cargo" : "Back to Cargo"}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div className="bench-context">
          <h3 id={heading}>
            {editing
              ? chinese
                ? "在 Bun 中测试一次修改"
                : "Test a change inside Bun"
              : chinese
                ? "将 Bun 工作区交还给 Cargo"
                : "Take Bun back to Cargo"}
          </h3>
        </div>
        {editing ? <BunEditLoop chinese={chinese} /> : <BunRoundTrip chinese={chinese} />}
      </CardContent>
      <CardFooter className="bench-footer">
        <span className="bench-provenance">
          <CircuitBoard aria-hidden />
          {editing
            ? chinese
              ? "贡献者实测"
              : "Contributor trial"
            : chinese
              ? "迁移实测"
              : "Migration trial"}{" "}
          · {editing ? trial.date : roundTrip.date}
        </span>
        <a href={method} className={buttonVariants({ variant: "link", size: "sm" })}>
          {chinese ? "复现方法" : "Reproduce run"}
          <ArrowUpRight data-icon="inline-end" />
        </a>
      </CardFooter>
    </>
  );
}
