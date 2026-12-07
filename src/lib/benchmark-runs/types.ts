interface TimeComparison {
  cargoMs: number;
  subrosaMs: number;
  pairs: number;
  revision: string;
  evidence: string;
}

export interface WorkflowComparison extends TimeComparison {
  ratio: number;
  ratioRange?: readonly [number, number];
  command: string;
}

export interface BenchmarkRun {
  label: string;
  labelZh: string;
  revision: string;
  workflowResults: string;
  notes: {
    concurrent: string;
    reuse: string;
    firstEdit: string;
    docsRebuild: string;
    docsSetup: string;
  };
  workflowHosts: readonly {
    host: string;
    slug: string;
    concurrent: WorkflowComparison;
    secondWorktree: WorkflowComparison;
    firstEdit: WorkflowComparison;
  }[];
  docsRebuildMethod: string;
  docsRebuildRuns: readonly (TimeComparison & { host: string })[];
  binaryFootprint: readonly { tool: string; version: string; bytes: number }[];
  subrosaSizeBuild: { host: string; revision: string; command: string; sha256: string };
}
