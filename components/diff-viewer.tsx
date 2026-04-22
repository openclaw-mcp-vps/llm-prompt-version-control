"use client";

import ReactDiffViewer from "react-diff-viewer";
import { summarizeDiff } from "@/lib/diff-utils";
import { Badge } from "@/components/ui/badge";

type DiffViewerProps = {
  previousPrompt: string;
  nextPrompt: string;
  previousLabel: string;
  nextLabel: string;
};

export function DiffViewer({
  previousPrompt,
  nextPrompt,
  previousLabel,
  nextLabel
}: DiffViewerProps) {
  const summary = summarizeDiff(previousPrompt, nextPrompt);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="success">+{summary.additions} chars</Badge>
        <Badge variant="danger">-{summary.deletions} chars</Badge>
        <Badge variant="outline">{summary.unchanged} unchanged</Badge>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--border)]">
        <ReactDiffViewer
          oldValue={previousPrompt}
          newValue={nextPrompt}
          splitView={true}
          leftTitle={previousLabel}
          rightTitle={nextLabel}
          hideLineNumbers={false}
          showDiffOnly={false}
          useDarkTheme={true}
          styles={{
            diffContainer: {
              overflowX: "auto"
            },
            marker: {
              minWidth: "2.25rem"
            },
            gutter: {
              minWidth: "3rem"
            },
            contentText: {
              fontFamily: "var(--font-mono)",
              fontSize: "0.82rem",
              lineHeight: 1.5
            }
          }}
        />
      </div>
    </div>
  );
}
