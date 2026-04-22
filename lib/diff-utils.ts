import { createTwoFilesPatch, diffWordsWithSpace } from "diff";

export type DiffSummary = {
  additions: number;
  deletions: number;
  unchanged: number;
};

export function summarizeDiff(previousPrompt: string, nextPrompt: string): DiffSummary {
  const parts = diffWordsWithSpace(previousPrompt, nextPrompt);

  return parts.reduce<DiffSummary>(
    (summary, part) => {
      const length = part.value.length;

      if (part.added) {
        summary.additions += length;
      } else if (part.removed) {
        summary.deletions += length;
      } else {
        summary.unchanged += length;
      }

      return summary;
    },
    { additions: 0, deletions: 0, unchanged: 0 }
  );
}

export function buildUnifiedPromptDiff(
  previousPrompt: string,
  nextPrompt: string,
  previousLabel = "previous",
  nextLabel = "next"
) {
  return createTwoFilesPatch(
    previousLabel,
    nextLabel,
    previousPrompt,
    nextPrompt,
    "",
    "",
    {
      context: 4
    }
  );
}
