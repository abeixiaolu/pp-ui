import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { spring } from "../lib/springs";
import type { FluidHoverItemRect } from "./use-fluid-hover";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export const mergeSpring = spring.moderate;
export const cornerDelay = 0.07;
const convergeMs = (mergeSpring.duration + cornerDelay) * 1000 + 80;
const splitMs = mergeSpring.duration * 1000 + 80;

type Rect = { top: number; left: number; width: number; height: number };
type Radii = [number, number, number, number];

export interface SelBlock extends Rect {
  /** 块的稳定 key */
  key: string;
  /** 四角半径：左上、右上、右下、左下 */
  radii: Radii;
  /** 跳过弹簧直接到位 */
  instant: boolean;
  /** 退场时不淡出直接移除 */
  exitInstant: boolean;
  /** 圆角变化延后于边缘移动 */
  delayCorners: boolean;
  /** 覆盖默认的圆角延迟（秒） */
  cornerDelay?: number;
  /** 覆盖默认不透明度 */
  opacity?: number;
  /** 新挂载时的起始状态 */
  enterFrom?: { top: number; height: number; radii: Radii };
}

export type Run = { start: number; end: number; id: number };

interface RunIds {
  runs: Run[];
  byRow: Map<number, number>;
  lastId: number;
}

function assignRunIds(
  sorted: readonly number[],
  prev: ReadonlyMap<number, number>,
  lastId: number
): RunIds {
  const spans: { start: number; end: number }[] = [];
  for (const idx of sorted) {
    const last = spans[spans.length - 1];
    if (last && idx === last.end + 1) last.end = idx;
    else spans.push({ start: idx, end: idx });
  }

  const usedIds = new Set<number>();
  const byRow = new Map<number, number>();
  let nextId = lastId;
  const runs = spans.map((span) => {
    let stableId: number | null = null;
    for (let i = span.start; i <= span.end && stableId === null; i++) {
      const prevId = prev.get(i);
      if (prevId !== undefined && !usedIds.has(prevId)) stableId = prevId;
    }
    const id = stableId ?? ++nextId;
    usedIds.add(id);
    for (let i = span.start; i <= span.end; i++) byRow.set(i, id);
    return { ...span, id };
  });
  return { runs, byRow, lastId: nextId };
}

export function useSelectionRuns(checkedIndices: readonly number[]): Run[] {
  const sorted = checkedIndices.toSorted((a, b) => a - b);
  const key = sorted.join(",");
  const [ids, setIds] = useState(() => ({ key, ...assignRunIds(sorted, new Map(), 0) }));
  if (ids.key === key) return ids.runs;
  const next = { key, ...assignRunIds(sorted, ids.byRow, ids.lastId) };
  setIds(next);
  return next.runs;
}

interface Boundary {
  tid: number;
  kind: "merge" | "split";
  survivorId: number;
  otherId: number;
  gapIndex: number;
  phase: "converge" | "commit" | "splitIn" | "diverge";
}

function bridgePair(outer: Run, runs: Run[]) {
  const inside = runs
    .filter((r) => r.start >= outer.start && r.end <= outer.end)
    .toSorted((a, b) => a.start - b.start);
  if (inside.length !== 2) return null;
  const [up, lo] = inside;
  return lo.start === up.end + 2 ? { up, lo, gap: up.end + 1 } : null;
}

function detectBoundaries(prev: Run[], cur: Run[], nextTid: () => number): Boundary[] {
  const found: Boundary[] = [];
  for (const c of cur) {
    const p = bridgePair(c, prev);
    if (p && (c.id === p.up.id || c.id === p.lo.id))
      found.push({
        tid: nextTid(),
        kind: "merge",
        survivorId: c.id,
        otherId: c.id === p.up.id ? p.lo.id : p.up.id,
        gapIndex: p.gap,
        phase: "converge",
      });
  }
  for (const p of prev) {
    const c = bridgePair(p, cur);
    if (c)
      found.push({
        tid: nextTid(),
        kind: "split",
        survivorId: c.up.id,
        otherId: c.lo.id,
        gapIndex: c.gap,
        phase: "splitIn",
      });
  }
  return found;
}

function isStillValid(b: Boundary, cur: Run[]): boolean {
  return b.kind === "merge"
    ? cur.some((c) => c.id === b.survivorId && b.gapIndex > c.start && b.gapIndex < c.end)
    : cur.some((c) => c.id === b.survivorId && c.end === b.gapIndex - 1) &&
        cur.some((c) => c.id === b.otherId && c.start === b.gapIndex + 1);
}

function pinSplit(up: SelBlock, lo: SelBlock, midY: number, R: number) {
  const bottom = lo.top + lo.height;
  up.height = midY - up.top;
  up.radii = [R, R, 0, 0];
  up.instant = true;
  lo.top = midY;
  lo.height = bottom - midY;
  lo.radii = [0, 0, R, R];
  lo.instant = true;
  lo.enterFrom = { top: midY, height: bottom - midY, radii: [0, 0, R, R] };
}

function applyMerge(blocks: SelBlock[], b: Boundary, sv: SelBlock, gap: Rect, R: number) {
  const midY = gap.top + gap.height / 2;
  if (b.phase === "commit") {
    sv.instant = true;
    blocks.push({
      key: `sel-${b.otherId}`,
      top: midY,
      left: sv.left,
      width: sv.width,
      height: sv.top + sv.height - midY,
      radii: [0, 0, R, R],
      instant: true,
      exitInstant: true,
      delayCorners: false,
      opacity: 0,
    });
    return;
  }
  const mergeCornerDelay = Math.min(
    cornerDelay + 0.03,
    Math.max(cornerDelay, cornerDelay + (midY / Math.max(gap.height, 1)) * 0.002)
  );
  const bottom = sv.top + sv.height;
  sv.height = midY - sv.top;
  sv.radii = [R, R, 0, 0];
  sv.delayCorners = true;
  sv.cornerDelay = mergeCornerDelay;
  blocks.push({
    key: `sel-${b.otherId}`,
    top: midY,
    left: sv.left,
    width: sv.width,
    height: bottom - midY,
    radii: [0, 0, R, R],
    enterFrom: { top: midY, height: bottom - midY, radii: [R, R, R, R] },
    instant: false,
    exitInstant: true,
    delayCorners: true,
    cornerDelay: mergeCornerDelay,
  });
}

export function useMergeSplitBlocks(
  runs: Run[],
  itemRects: FluidHoverItemRect[],
  R: number
): SelBlock[] {
  const [boundaries, setBoundaries] = useState<Boundary[]>([]);
  const [prevRuns, setPrevRuns] = useState<Run[]>([]);
  const tidRef = useRef(0);
  const timersRef = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const runsSig = runs.map((g) => `${g.id}:${g.start}-${g.end}`).join("|");

  useIsoLayoutEffect(() => {
    const cur = runs;
    const found = detectBoundaries(prevRuns, cur, () => ++tidRef.current);
    setPrevRuns(cur.map((r) => ({ ...r })));
    for (const b of found) {
      timersRef.current.set(
        b.tid,
        setTimeout(
          () => {
            timersRef.current.delete(b.tid);
            setBoundaries((bs) =>
              bs.some((x) => x.tid === b.tid)
                ? bs.flatMap((x) =>
                    x.tid !== b.tid
                      ? [x]
                      : x.kind === "merge"
                        ? [{ ...x, phase: "commit" as const }]
                        : []
                  )
                : bs
            );
          },
          b.kind === "merge" ? convergeMs : splitMs
        )
      );
    }
    setBoundaries((active) => {
      for (const b of active) {
        if (isStillValid(b, cur)) continue;
        const timer = timersRef.current.get(b.tid);
        if (timer !== undefined) {
          clearTimeout(timer);
          timersRef.current.delete(b.tid);
        }
      }
      return [...active.filter((b) => isStillValid(b, cur)), ...found];
    });
  }, [runsSig]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (!boundaries.some((b) => b.phase === "splitIn" || b.phase === "commit")) return;
    const frame = requestAnimationFrame(() =>
      setBoundaries((bs) =>
        bs.flatMap((b) =>
          b.phase === "commit" ? [] : [{ ...b, phase: b.phase === "splitIn" ? "diverge" : b.phase }]
        )
      )
    );
    return () => cancelAnimationFrame(frame);
  }, [boundaries]);

  const rectOf = (start: number, end: number): Rect | null => {
    const s = itemRects[start];
    const e = itemRects[end];
    if (!s || !e) return null;
    return {
      top: s.top,
      left: Math.min(s.left, e.left),
      width: Math.max(s.width, e.width),
      height: e.top + e.height - s.top,
    };
  };
  const blocks: SelBlock[] = [];
  for (const run of runs) {
    const r = rectOf(run.start, run.end);
    if (r)
      blocks.push({
        key: `sel-${run.id}`,
        ...r,
        radii: [R, R, R, R],
        instant: false,
        exitInstant: false,
        delayCorners: false,
      });
  }
  const byId = new Map(blocks.map((b) => [b.key, b]));
  for (const b of boundaries) {
    const gap = itemRects[b.gapIndex];
    const sv = byId.get(`sel-${b.survivorId}`);
    if (!gap || !sv) continue;
    if (b.kind === "merge") {
      applyMerge(blocks, b, sv, gap, R);
    } else if (b.phase === "splitIn") {
      const lo = byId.get(`sel-${b.otherId}`);
      if (lo) pinSplit(sv, lo, gap.top + gap.height / 2, R);
    }
  }

  for (const p of prevRuns) {
    const c = bridgePair(p, runs);
    const gap = c && itemRects[c.gap];
    if (!c || !gap) continue;
    const up = byId.get(`sel-${c.up.id}`);
    const lo = byId.get(`sel-${c.lo.id}`);
    if (up && lo) pinSplit(up, lo, gap.top + gap.height / 2, R);
  }

  return blocks;
}
