import { Clipboard } from "lucide-react";
import { useState } from "react";
import { AnimatedCheck } from "@/components/icons/animated-check";
import { Button } from "@/components/ui/button";

export function CommandBlock({ command, chinese = false }: { command: string; chinese?: boolean }) {
  const [status, setStatus] = useState<"ready" | "copied" | "failed">("ready");
  const copy = chinese ? "复制代码" : "Copy code";
  return (
    <div className="not-prose relative w-full min-w-0 rounded-lg border border-border bg-card">
      <pre className="overflow-x-auto p-4 pr-14 text-sm text-card-foreground">
        <code>{command}</code>
      </pre>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label={copy}
        className="absolute top-2 right-2"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(command);
            setStatus("copied");
          } catch {
            setStatus("failed");
          }
        }}
      >
        {status === "copied" ? <AnimatedCheck aria-hidden /> : <Clipboard aria-hidden />}
      </Button>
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
