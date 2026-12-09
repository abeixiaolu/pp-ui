import { useMemo } from "react";
import type { FluidHoverItemRect } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";

export interface SelectionRun {
  start: number;
  end: number;
}

export function buildSelectionRuns(
  selectedIndices: readonly number[],
  groupKeys?: readonly (string | null)[]
): SelectionRun[] {
  const sorted = [...selectedIndices].sort((a, b) => a - b);
  const runs: SelectionRun[] = [];
  for (const idx of sorted) {
    const last = runs[runs.length - 1];
    const sameGroup =
      !groupKeys ||
      last === undefined ||
      groupKeys[idx] === groupKeys[last.end];
    if (last && idx === last.end + 1 && sameGroup) last.end = idx;
    else runs.push({ start: idx, end: idx });
  }
  return runs;
}

export function SelectSelectionFills({
  runs,
  itemRects,
  isMeasured,
  className,
}: {
  runs: readonly SelectionRun[];
  itemRects: readonly (FluidHoverItemRect | undefined)[];
  isMeasured: boolean;
  className?: string;
}) {
  const blocks = useMemo(() => {
    if (!isMeasured) return [];
    return runs.flatMap((run) => {
      const start = itemRects[run.start];
      const end = itemRects[run.end];
      if (!start || !end) return [];
      return [
        {
          key: `${run.start}-${run.end}`,
          top: start.top,
          left: Math.min(start.left, end.left),
          width: Math.max(start.width, end.width),
          height: end.top + end.height - start.top,
        },
      ];
    });
  }, [isMeasured, itemRects, runs]);

  if (blocks.length === 0) return null;

  return (
    <>
      {blocks.map((block) => (
        <span
          key={block.key}
          aria-hidden="true"
          data-slot="select-selection-fill"
          className={cn(
            "pointer-events-none absolute top-0 left-0 z-0 rounded-pp-xs bg-primary-bg",
            "transition-[transform,width,height,opacity] duration-(--pp-duration-enter-fast,120ms)",
            "ease-(--pp-ease-spring-fast,cubic-bezier(0.2,0,0,1)) motion-reduce:transition-opacity",
            className
          )}
          style={{
            transform: `translate3d(${block.left}px, ${block.top}px, 0)`,
            width: `${block.width}px`,
            height: `${block.height}px`,
          }}
        />
      ))}
    </>
  );
}
