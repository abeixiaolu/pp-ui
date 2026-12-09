import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { measureInspectTarget, type InspectMetrics } from "@/lib/inspect-metrics";

export interface InspectOverlayProps {
  /** 预览容器引用，用于计算标尺范围与元素相对坐标 */
  containerRef: RefObject<HTMLElement | null>;
}

const RULER_TOP = 18;
const RULER_LEFT = 22;
const MINOR_STEP = 10;
const MAJOR_STEP = 50;
const CARD_GAP = 8;
const CARD_MAX_WIDTH = 228;
const CARD_ESTIMATED_HEIGHT = 104;

function buildTicks(length: number, start: number) {
  const ticks: { pos: number; value: number; major: boolean }[] = [];
  if (length <= start) return ticks;
  for (let pos = start; pos <= length; pos += MINOR_STEP) {
    const value = Math.round(pos - start);
    ticks.push({ pos, value, major: value % MAJOR_STEP === 0 });
  }
  return ticks;
}

function computeCardPosition(
  target: InspectMetrics,
  containerWidth: number,
  containerHeight: number
) {
  const cardWidth = Math.min(CARD_MAX_WIDTH, Math.max(160, containerWidth - 16));
  const preferredLeft = target.left + target.width / 2 - cardWidth / 2;
  const maxLeft = Math.max(8, containerWidth - cardWidth - 8);
  const left = Math.max(8, Math.min(preferredLeft, maxLeft));

  const aboveTop = target.top - CARD_ESTIMATED_HEIGHT - CARD_GAP;
  const belowTop = target.top + target.height + CARD_GAP;
  const minTop = RULER_TOP + 4;
  const maxTop = Math.max(minTop, containerHeight - CARD_ESTIMATED_HEIGHT - 8);

  let top = aboveTop >= minTop ? aboveTop : belowTop;
  if (top > maxTop) {
    top = Math.max(minTop, Math.min(aboveTop, maxTop));
  }

  return { left, top, width: cardWidth };
}

export function InspectOverlay({ containerRef }: InspectOverlayProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [target, setTarget] = useState<InspectMetrics | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => {
      setSize({ width: container.clientWidth, height: container.clientHeight });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      const { clientX, clientY } = event;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        setTarget(measureInspectTarget(clientX, clientY, rect, overlayRef.current));
      });
    },
    [containerRef]
  );

  const handleMouseLeave = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    setTarget(null);
  }, []);

  const blockEvent = useCallback(
    (event: MouseEvent<HTMLDivElement> | PointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
    },
    []
  );

  const xTicks = useMemo(() => buildTicks(size.width, RULER_LEFT), [size.width]);
  const yTicks = useMemo(() => buildTicks(size.height, RULER_TOP), [size.height]);

  const cardPos = useMemo(() => {
    if (!target || size.width <= 0 || size.height <= 0) return null;
    return computeCardPosition(target, size.width, size.height);
  }, [target, size.width, size.height]);

  const xBandLeft = target ? Math.max(target.left, RULER_LEFT) : 0;
  const xBandWidth = target ? Math.max(0, target.left + target.width - xBandLeft) : 0;
  const yBandTop = target ? Math.max(target.top, RULER_TOP) : 0;
  const yBandHeight = target ? Math.max(0, target.top + target.height - yBandTop) : 0;

  return (
    <div
      ref={overlayRef}
      role="presentation"
      data-inspect-ui=""
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseDown={blockEvent}
      onPointerDown={blockEvent}
      className="absolute inset-0 z-20 cursor-crosshair select-none overflow-hidden"
    >
      <svg
        width={size.width}
        height={RULER_TOP}
        className="pointer-events-none absolute top-0 left-0 text-primary"
      >
        <rect
          x={0}
          y={0}
          width={size.width}
          height={RULER_TOP}
          fill="var(--ff-bg)"
          fillOpacity={0.82}
        />
        <line
          x1={0}
          y1={RULER_TOP - 0.5}
          x2={size.width}
          y2={RULER_TOP - 0.5}
          stroke="var(--ff-hairline-strong)"
          strokeWidth={1}
        />
        {target && xBandWidth > 0 && (
          <rect
            x={xBandLeft}
            y={0}
            width={xBandWidth}
            height={RULER_TOP}
            fill="currentColor"
            fillOpacity={0.18}
          />
        )}
        {xTicks.map((tick) => (
          <g key={`x-${tick.pos}`}>
            <line
              x1={tick.pos}
              y1={0}
              x2={tick.pos}
              y2={tick.major ? 7 : 4}
              stroke="currentColor"
              strokeWidth={1}
              opacity={tick.major ? 0.78 : 0.32}
            />
            {tick.major && (
              <text
                x={tick.pos + 2}
                y={15}
                fontSize={9}
                fill="currentColor"
                fontFamily="monospace"
                opacity={0.82}
              >
                {tick.value}
              </text>
            )}
          </g>
        ))}
      </svg>

      <svg
        width={RULER_LEFT}
        height={size.height}
        className="pointer-events-none absolute top-0 left-0 text-primary"
      >
        <rect
          x={0}
          y={0}
          width={RULER_LEFT}
          height={size.height}
          fill="var(--ff-bg)"
          fillOpacity={0.82}
        />
        <line
          x1={RULER_LEFT - 0.5}
          y1={0}
          x2={RULER_LEFT - 0.5}
          y2={size.height}
          stroke="var(--ff-hairline-strong)"
          strokeWidth={1}
        />
        {target && yBandHeight > 0 && (
          <rect
            x={0}
            y={yBandTop}
            width={RULER_LEFT}
            height={yBandHeight}
            fill="currentColor"
            fillOpacity={0.18}
          />
        )}
        {yTicks.map((tick) => (
          <g key={`y-${tick.pos}`}>
            <line
              x1={0}
              y1={tick.pos}
              x2={tick.major ? 7 : 4}
              y2={tick.pos}
              stroke="currentColor"
              strokeWidth={1}
              opacity={tick.major ? 0.78 : 0.32}
            />
            {tick.major && (
              <text
                x={14}
                y={tick.pos + 2}
                fontSize={9}
                fill="currentColor"
                fontFamily="monospace"
                textAnchor="middle"
                dominantBaseline="middle"
                opacity={0.82}
                transform={`rotate(-90 14 ${tick.pos + 2})`}
              >
                {tick.value}
              </text>
            )}
          </g>
        ))}
      </svg>

      {target && (
        <>
          <div
            className="pointer-events-none absolute bg-primary/18"
            style={{
              left: target.content.left,
              top: target.content.top,
              width: target.content.width,
              height: target.content.height,
            }}
          />

          {target.padStrips.map((strip, index) => (
            <div
              key={`pad-${index}`}
              className="pointer-events-none absolute flex items-center justify-center bg-emerald-500/24"
              style={{
                left: strip.left,
                top: strip.top,
                width: strip.width,
                height: strip.height,
              }}
            >
              {strip.width >= 14 && strip.height >= 12 && (
                <span className="font-mono text-[9px] leading-none font-medium text-emerald-950 dark:text-emerald-100">
                  {strip.label}
                </span>
              )}
            </div>
          ))}

          <div
            className="pointer-events-none absolute top-0 bottom-0 w-px bg-primary/55"
            style={{ left: target.left }}
          />
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-px bg-primary/55"
            style={{ left: target.left + target.width }}
          />
          <div
            className="pointer-events-none absolute right-0 left-0 h-px bg-primary/55"
            style={{ top: target.top }}
          />
          <div
            className="pointer-events-none absolute right-0 left-0 h-px bg-primary/55"
            style={{ top: target.top + target.height }}
          />
        </>
      )}

      {target && cardPos && (
        <div
          className="pointer-events-none absolute z-30 rounded-(--ff-radius-control) border border-(--ff-hairline-strong) bg-(--ff-surface-2)/95 px-2.5 py-2 font-mono text-[11px] leading-4 text-(--ff-fg) shadow-(--ff-shadow-popover) backdrop-blur-sm"
          style={{
            left: cardPos.left,
            top: cardPos.top,
            width: cardPos.width,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-semibold text-primary">{target.anchor}</span>
            <span className="shrink-0 text-(--ff-muted)">{target.size}</span>
          </div>
          {target.anchor !== target.tag && (
            <div className="text-[10px] text-(--ff-subtle)">{`<${target.tag}>`}</div>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-(--ff-muted)">
            <span>pad {target.padding}</span>
            {target.gap && <span>gap {target.gap}</span>}
          </div>
          {target.text && (
            <div className="mt-0.5 flex items-center justify-between gap-2 text-(--ff-muted)">
              <span>{target.text.summary}</span>
              <span className="inline-flex items-center gap-1">
                <span
                  className="inline-block size-2.5 rounded-xs border border-(--ff-hairline-strong)"
                  style={{ backgroundColor: target.text.color }}
                />
                <span>{target.text.color}</span>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
