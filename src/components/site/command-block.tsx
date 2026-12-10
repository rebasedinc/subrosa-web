import { Clipboard } from "lucide-react";
import { useState, type ReactNode } from "react";
import { AnimatedCheck } from "@/components/icons/animated-check";
import { Button } from "@/components/ui/button";

export function CopyableBlock({
  value,
  children,
  chinese = false,
  copyLabel,
}: {
  value: string;
  children: ReactNode;
  chinese?: boolean;
  copyLabel?: string;
}) {
  const [status, setStatus] = useState<"ready" | "copied" | "failed">("ready");
  const copy = copyLabel ?? (chinese ? "复制代码" : "Copy code");
  return (
    <div className="not-prose w-full min-w-0 rounded-lg border border-border bg-card">
      <div className="grid grid-cols-[minmax(0,1fr)_auto]">
        {children}
        <div className="flex items-start px-1.5 py-1.5">
          <Button
            type="button"
            size={copyLabel ? "lg" : "icon"}
            variant="ghost"
            aria-label={copy}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(value);
                setStatus("copied");
              } catch {
                setStatus("failed");
              }
            }}
          >
            {status === "copied" ? (
              <AnimatedCheck data-icon="inline-start" aria-hidden />
            ) : (
              <Clipboard data-icon="inline-start" aria-hidden />
            )}
            {copyLabel}
          </Button>
        </div>
      </div>
      <span
        role="status"
        className={
          status === "failed" ? "block px-4 pb-3 text-sm text-muted-foreground" : "sr-only"
        }
      >
        {status === "copied" && (chinese ? "已复制" : "Copied")}
        {status === "failed" &&
          (chinese ? "请手动选中并复制代码。" : "Select the code to copy it manually.")}
      </span>
    </div>
  );
}

export function CommandBlock({
  command,
  chinese = false,
  copyLabel,
}: {
  command: string;
  chinese?: boolean;
  copyLabel?: string;
}) {
  return (
    <CopyableBlock value={command} chinese={chinese} copyLabel={copyLabel}>
      <pre className="min-w-0 overflow-x-auto p-4 text-sm text-card-foreground">
        <code>{command}</code>
      </pre>
    </CopyableBlock>
  );
}
