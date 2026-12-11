import { useEffect, useState, type CSSProperties } from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@palmpay/ui";
import { PlusIcon, SearchIcon } from "@palmpay/icons";

type CursorId = "cursor" | "claude" | "hanako";
type StagePhase = "idle" | "build" | "done" | "out";

interface Point {
  x: number;
  y: number;
}

interface Frame {
  /** ms this frame stays on screen */
  hold: number;
  /** number of page blocks placed so far (0–6) */
  shown: number;
  active: CursorId | null;
  phase: StagePhase;
  /** cursors are on the canvas */
  enter: boolean;
  move?: Partial<Record<CursorId, Point>>;
}

const AGENTS = [
  { id: "cursor", name: "Cursor", color: "#5b6cff" },
  { id: "claude", name: "Claude", color: "#d97757" },
  { id: "hanako", name: "Hanako", color: "#0e9f8a" },
] as const satisfies readonly { id: CursorId; name: string; color: string }[];

const START: Record<CursorId, Point> = {
  cursor: { x: -8, y: 44 },
  claude: { x: 40, y: 122 },
  hanako: { x: 108, y: 90 },
};

const PARK: Record<CursorId, Point> = {
  cursor: { x: 24, y: 88 },
  claude: { x: 48, y: 88 },
  hanako: { x: 72, y: 88 },
};

const FRAME_SCRIPT: readonly Frame[] = [
  { hold: 420, shown: 0, active: null, phase: "idle", enter: false, move: START },
  { hold: 460, shown: 0, active: null, phase: "build", enter: true, move: PARK },
  // Cursor places the page title, then the primary button.
  {
    hold: 520,
    shown: 0,
    active: "cursor",
    phase: "build",
    enter: true,
    move: { cursor: { x: 28, y: 12 } },
  },
  { hold: 460, shown: 1, active: "cursor", phase: "build", enter: true },
  {
    hold: 420,
    shown: 1,
    active: "cursor",
    phase: "build",
    enter: true,
    move: { cursor: { x: 81, y: 10 } },
  },
  { hold: 460, shown: 2, active: "cursor", phase: "build", enter: true },
  // Claude places the search input, then the status filter.
  {
    hold: 420,
    shown: 2,
    active: "claude",
    phase: "build",
    enter: true,
    move: { claude: { x: 20, y: 29 }, cursor: PARK.cursor },
  },
  { hold: 460, shown: 3, active: "claude", phase: "build", enter: true },
  {
    hold: 420,
    shown: 3,
    active: "claude",
    phase: "build",
    enter: true,
    move: { claude: { x: 69, y: 29 } },
  },
  { hold: 460, shown: 4, active: "claude", phase: "build", enter: true },
  // Hanako fills the table: header + first row, then the rest.
  {
    hold: 400,
    shown: 4,
    active: "hanako",
    phase: "build",
    enter: true,
    move: { hanako: { x: 30, y: 48 }, claude: PARK.claude },
  },
  { hold: 460, shown: 5, active: "hanako", phase: "build", enter: true },
  {
    hold: 420,
    shown: 5,
    active: "hanako",
    phase: "build",
    enter: true,
    move: { hanako: { x: 52, y: 70 } },
  },
  { hold: 520, shown: 6, active: "hanako", phase: "build", enter: true },
  // Hold the finished page, then fade the whole scene out and loop.
  {
    hold: 2000,
    shown: 6,
    active: null,
    phase: "done",
    enter: true,
    move: { hanako: PARK.hanako },
  },
  { hold: 520, shown: 6, active: null, phase: "out", enter: true },
];

const FRAME_POSITIONS: Record<CursorId, Point>[] = (() => {
  const current = { ...START };
  return FRAME_SCRIPT.map((frame) => {
    if (frame.move) Object.assign(current, frame.move);
    return { ...current };
  });
})();

const TOTAL_BLOCKS = 6;

const COPY = {
  zh: {
    tag: "AI 协作生成",
    url: "internal.palmpay.design/refunds",
    pageEyebrow: "FINANCE OPS · REFUNDS",
    pageTitle: "退款审批队列",
    pageSub: "由 3 个 AI 助手拼装，全部使用 @palmpay/ui 组件",
    pageAction: "新建审批",
    searchPlaceholder: "搜索商户或单号",
    filterAll: "全部状态",
    filterPending: "待审批",
    filterDone: "已完成",
    filterCount: "24 待审",
    colMerchant: "商户",
    colAmount: "金额",
    colStatus: "状态",
    statusPending: "待审批",
    statusReview: "复核中",
    statusDone: "已完成",
    idle: "3 个 AI 助手已就位",
    building: "正在拼装页面",
    done: "页面已生成",
    out: "重新开始…",
    placed: "组件",
    a11y: "演示：Cursor、Claude 与 Hanako 三个 AI 助手用 @palmpay/ui 组件协作生成一个退款审批页面。",
  },
  en: {
    tag: "AI BUILD SESSION",
    url: "internal.palmpay.design/refunds",
    pageEyebrow: "FINANCE OPS · REFUNDS",
    pageTitle: "Refund approval queue",
    pageSub: "Assembled by 3 AI agents from @palmpay/ui components",
    pageAction: "New approval",
    searchPlaceholder: "Search merchant or ID",
    filterAll: "All status",
    filterPending: "Pending",
    filterDone: "Done",
    filterCount: "24 pending",
    colMerchant: "Merchant",
    colAmount: "Amount",
    colStatus: "Status",
    statusPending: "Pending",
    statusReview: "In review",
    statusDone: "Done",
    idle: "3 AI agents ready",
    building: "Building the page",
    done: "Page generated",
    out: "Restarting…",
    placed: "components",
    a11y: "Demo: three AI agents — Cursor, Claude and Hanako — assemble a refund approval page from @palmpay/ui components.",
  },
} as const;

const ROWS = [
  { id: "NR", merchant: "Northline Retail", amount: "₦ 1,284,500", status: "pending" },
  { id: "KL", merchant: "Kola Logistics", amount: "₦ 860,200", status: "review" },
  { id: "ZD", merchant: "Zuri Digital", amount: "₦ 412,000", status: "done" },
] as const;

const DROP_OFFSETS: Record<number, { x: string; y: string }> = {
  1: { x: "16px", y: "12px" },
  2: { x: "-14px", y: "10px" },
  3: { x: "18px", y: "10px" },
  4: { x: "-16px", y: "8px" },
  5: { x: "20px", y: "14px" },
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

function CursorGlyph({ color }: { color: string }) {
  return (
    <svg
      aria-hidden="true"
      width="15"
      height="17"
      viewBox="0 0 15 17"
      fill="none"
      className="ai-cursor-glyph"
      style={{ color }}
    >
      <path
        d="M1.4 1.5 13.3 7.7c.8.4.7 1.5-.1 1.8l-4.5 1.6-1.6 4.5c-.3.8-1.4.9-1.8.1L1.4 1.5Z"
        fill="currentColor"
        stroke="#fff"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface AiBuildStageProps {
  lang?: string;
}

export function AiBuildStage({ lang = "zh" }: AiBuildStageProps) {
  const locale = lang === "en" ? "en" : "zh";
  const t = COPY[locale];
  const reducedMotion = useReducedMotion();

  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    let index = 0;
    let timer = 0;

    const step = () => {
      setFrameIndex(index);
      timer = window.setTimeout(() => {
        index = (index + 1) % FRAME_SCRIPT.length;
        step();
      }, FRAME_SCRIPT[index].hold);
    };

    step();
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  const frame = FRAME_SCRIPT[frameIndex];
  const prevShown = frameIndex === 0 ? 0 : FRAME_SCRIPT[frameIndex - 1].shown;
  const positions = FRAME_POSITIONS[frameIndex];

  const shown = reducedMotion ? TOTAL_BLOCKS : frame.shown;
  const phase: StagePhase = reducedMotion ? "done" : frame.phase;
  const active = reducedMotion ? null : frame.active;
  const cursorsVisible = !reducedMotion && frame.enter && phase !== "done" && phase !== "out";
  const isDrop = !reducedMotion && frame.shown > prevShown;

  const filterItems = [
    { value: "all", label: t.filterAll },
    { value: "pending", label: t.filterPending },
    { value: "done", label: t.filterDone },
  ];

  const statusLabel =
    phase === "done"
      ? t.done
      : phase === "out"
        ? t.out
        : active
          ? `${AGENTS.find((agent) => agent.id === active)?.name} · ${t.building}`
          : t.idle;

  return (
    <div className="ai-stage" data-phase={phase}>
      <p className="sr-only">{t.a11y}</p>
      <div className="ai-stage-frame">
        <div className="ai-stage-chrome">
          <span aria-hidden="true" className="ai-stage-dots">
            <span />
            <span />
            <span />
          </span>
          <span className="ai-stage-url">
            <span aria-hidden="true" className="ai-stage-lock" />
            {t.url}
          </span>
          <span className="ai-stage-tag" data-live={phase === "build" ? "true" : undefined}>
            <span aria-hidden="true" className="ai-stage-tag-dot" />
            {t.tag}
          </span>
        </div>

        <div className="ai-stage-canvas" inert aria-hidden="true">
          <div className="ai-stage-scene">
            <div className="ai-page">
              <div className="flex items-start justify-between gap-3">
                <div
                  className="ai-block min-w-0"
                  data-on={shown >= 1}
                  style={
                    {
                      "--drop-x": DROP_OFFSETS[1].x,
                      "--drop-y": DROP_OFFSETS[1].y,
                    } as CSSProperties
                  }
                >
                  <div className="font-mono text-[9px] tracking-[0.16em] text-[var(--ff-subtle)] uppercase">
                    {t.pageEyebrow}
                  </div>
                  <div className="mt-1 truncate text-[15.5px] leading-tight tracking-[-0.02em] text-[var(--ff-fg)]">
                    {t.pageTitle}
                  </div>
                  <div className="mt-1 line-clamp-2 text-[10.5px] leading-[15px] text-[var(--ff-muted)]">
                    {t.pageSub}
                  </div>
                </div>

                <div
                  className="ai-block shrink-0"
                  data-on={shown >= 2}
                  style={
                    {
                      "--drop-x": DROP_OFFSETS[2].x,
                      "--drop-y": DROP_OFFSETS[2].y,
                    } as CSSProperties
                  }
                >
                  <Button size="sm" tabIndex={-1} className="text-[11.5px]">
                    <PlusIcon className="size-3.5" />
                    {t.pageAction}
                  </Button>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <div
                  className="ai-block relative min-w-0 flex-1"
                  data-on={shown >= 3}
                  style={
                    {
                      "--drop-x": DROP_OFFSETS[3].x,
                      "--drop-y": DROP_OFFSETS[3].y,
                    } as CSSProperties
                  }
                >
                  <SearchIcon
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-2.5 z-10 size-3.5 -translate-y-1/2 text-[var(--ff-subtle)]"
                  />
                  <Input
                    size="sm"
                    readOnly
                    tabIndex={-1}
                    placeholder={t.searchPlaceholder}
                    className="h-8 pl-8 text-[11.5px]"
                  />
                </div>

                <div
                  className="ai-block flex shrink-0 items-center gap-1.5"
                  data-on={shown >= 4}
                  style={
                    {
                      "--drop-x": DROP_OFFSETS[4].x,
                      "--drop-y": DROP_OFFSETS[4].y,
                    } as CSSProperties
                  }
                >
                  <Select items={filterItems} defaultValue="all">
                    <SelectTrigger size="sm" tabIndex={-1} className="h-8 w-[88px] text-[11.5px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      {filterItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Badge variant="secondary" className="hidden text-[10px] sm:inline-flex">
                    {t.filterCount}
                  </Badge>
                </div>
              </div>

              <div
                className="ai-block mt-3 overflow-hidden rounded-[min(var(--ff-radius),8px)] border border-[var(--ff-hairline)]"
                data-on={shown >= 5}
                style={
                  {
                    "--drop-x": DROP_OFFSETS[5].x,
                    "--drop-y": DROP_OFFSETS[5].y,
                  } as CSSProperties
                }
              >
                <Table className="text-[11px]">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="h-7 px-2 text-[10px] font-medium text-[var(--ff-subtle)]">
                        {t.colMerchant}
                      </TableHead>
                      <TableHead className="h-7 px-2 text-right text-[10px] font-medium text-[var(--ff-subtle)]">
                        {t.colAmount}
                      </TableHead>
                      <TableHead className="h-7 px-2 text-right text-[10px] font-medium text-[var(--ff-subtle)]">
                        {t.colStatus}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ROWS.map((row, index) => {
                      const rowOn = index === 0 ? shown >= 5 : shown >= 6;
                      return (
                        <TableRow
                          key={row.id}
                          className="ai-row hover:bg-transparent"
                          data-on={rowOn}
                          style={
                            index > 0 ? { transitionDelay: `${(index - 1) * 90}ms` } : undefined
                          }
                        >
                          <TableCell className="p-2">
                            <span className="flex items-center gap-2">
                              <Avatar size="sm">
                                <AvatarFallback>{row.id}</AvatarFallback>
                              </Avatar>
                              <span className="truncate text-[11px] text-[var(--ff-fg)]">
                                {row.merchant}
                              </span>
                            </span>
                          </TableCell>
                          <TableCell className="pp-tabular-nums p-2 text-right text-[11px] text-[var(--ff-fg)]">
                            {row.amount}
                          </TableCell>
                          <TableCell className="p-2 text-right">
                            <Badge
                              variant="outline"
                              className="gap-1 text-[10px] font-normal text-[var(--ff-muted)]"
                            >
                              <span
                                aria-hidden="true"
                                className={`size-1.5 rounded-full ${
                                  row.status === "pending"
                                    ? "bg-warning"
                                    : row.status === "review"
                                      ? "bg-primary"
                                      : "bg-success"
                                }`}
                              />
                              {row.status === "pending"
                                ? t.statusPending
                                : row.status === "review"
                                  ? t.statusReview
                                  : t.statusDone}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="ai-cursors">
              {AGENTS.map((agent) => {
                const point = positions[agent.id];
                return (
                  <span
                    key={agent.id}
                    className="ai-cursor"
                    data-in={cursorsVisible}
                    data-active={active === agent.id}
                    data-press={isDrop && active === agent.id}
                    data-label={point.x > 55 ? "left" : "right"}
                    style={{ "--x": point.x, "--y": point.y } as CSSProperties}
                  >
                    <CursorGlyph color={agent.color} />
                    <span className="ai-cursor-label" style={{ backgroundColor: agent.color }}>
                      {agent.name}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="ai-stage-foot">
          <div className="flex items-center gap-1.5">
            {AGENTS.map((agent) => (
              <span key={agent.id} className="ai-agent-chip" data-active={active === agent.id}>
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: agent.color }}
                />
                {agent.name}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 text-[10.5px] text-[var(--ff-subtle)]">
            <span className="ai-stage-status" data-tone={phase}>
              {statusLabel}
            </span>
            <span className="pp-tabular-nums font-mono text-[10px]">
              {shown}/{TOTAL_BLOCKS} {t.placed}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
