import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Input,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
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
import { PlusIcon, RefreshIcon, SearchIcon, SparklesIcon, ArrowUpRightIcon } from "@palmpay/icons";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

type Locale = "zh" | "en";
type ScenarioId = "refunds" | "orders" | "members";
type Phase = "typing" | "submit" | "building" | "done";
type BlockId = string;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface BlockDef {
  id: BlockId;
  adding: Record<Locale, string>;
  wire: ReactNode;
  real: ReactNode;
}

interface ScenarioDef {
  id: ScenarioId;
  title: Record<Locale, string>;
  prompt: Record<Locale, string>;
  blocks: BlockDef[];
}

const SCENARIO_IDS: ScenarioId[] = ["refunds", "orders", "members"];
const TYPE_MS = 28;
const SUBMIT_MS = 360;
const BLOCK_MS = 1100;
const REVEAL_AT = 0.38;
const AGENT_COLOR = "var(--primary)";

const UI = {
  zh: {
    waitingTitle: "等待开始",
    waitingSub: "尚未开始生成",
    buildingTitle: (done: number, total: number) => `正在搭建布局 · ${done} / ${total}`,
    buildingSub: (label: string, pct: number, left: string) => `${label} · ${pct}% · 约 ${left}`,
    doneSub: (n: number, time: string) => `${n} 个区块 · 用时 ${time}`,
    enter: "Enter",
    refresh: "重新生成",
    a11y: "演示：提示词逐字输入并发送后，Agent 按区块把灰色线框生成成真实的 @palmpay/ui 组件页面。",
  },
  en: {
    waitingTitle: "Waiting to start",
    waitingSub: "Generation has not started",
    buildingTitle: (done: number, total: number) => `Building layout · ${done} of ${total}`,
    buildingSub: (label: string, pct: number, left: string) => `${label} · ${pct}% · about ${left}`,
    doneSub: (n: number, time: string) => `${n} blocks · built in ${time}`,
    enter: "Enter",
    refresh: "Regenerate",
    a11y: "Demo: after the prompt is typed and submitted, Agent builds a page block by block from wireframes into real @palmpay/ui components.",
  },
} as const;

function WireBars({ lines }: { lines: Array<{ w: string | number; h?: number }> }) {
  return (
    <span className="ai-wire-stack">
      {lines.map((line, i) => (
        <span key={i} className="ai-wire-bar" style={{ width: line.w, height: line.h ?? 7 }} />
      ))}
    </span>
  );
}

function WireCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`ai-wire-card ${className}`.trim()}>{children}</span>;
}

const REFUND_ROWS = [
  { id: "NR", merchant: "Northline Retail", amount: "₦ 1,284,500", status: "pending" as const },
  { id: "KL", merchant: "Kola Logistics", amount: "₦ 860,200", status: "review" as const },
  { id: "ZD", merchant: "Zuri Digital", amount: "₦ 412,000", status: "done" as const },
];

const ORDER_CHART = [
  { day: "Mon", orders: 118 },
  { day: "Tue", orders: 142 },
  { day: "Wed", orders: 126 },
  { day: "Thu", orders: 168 },
  { day: "Fri", orders: 154 },
  { day: "Sat", orders: 132 },
  { day: "Sun", orders: 121 },
];

const ORDER_ROWS = [
  { id: "A1", buyer: "Ava Moore", total: "₦ 42,800", status: "paid" as const },
  { id: "B2", buyer: "Liam Park", total: "₦ 18,650", status: "shipped" as const },
  { id: "C3", buyer: "Nia Okoye", total: "₦ 9,420", status: "refund" as const },
];

const MEMBER_ROWS = [
  { id: "AM", name: "Ada Musa", role: "Admin", mail: "ada@palmpay.io" },
  { id: "JK", name: "Jonah Kane", role: "Ops", mail: "jonah@palmpay.io" },
  { id: "SL", name: "Sana Lee", role: "Risk", mail: "sana@palmpay.io" },
];

function buildScenarios(locale: Locale): ScenarioDef[] {
  const statusLabel = (s: "pending" | "review" | "done") =>
    locale === "zh"
      ? s === "pending"
        ? "待审批"
        : s === "review"
          ? "复核中"
          : "已完成"
      : s === "pending"
        ? "Pending"
        : s === "review"
          ? "In review"
          : "Done";

  const orderStatus = (s: "paid" | "shipped" | "refund") =>
    locale === "zh"
      ? s === "paid"
        ? "已支付"
        : s === "shipped"
          ? "已发货"
          : "已退款"
      : s === "paid"
        ? "Paid"
        : s === "shipped"
          ? "Shipped"
          : "Refunded";

  const refundFilter = [
    { value: "all", label: locale === "zh" ? "全部状态" : "All status" },
    { value: "pending", label: locale === "zh" ? "待审批" : "Pending" },
    { value: "done", label: locale === "zh" ? "已完成" : "Done" },
  ];

  const memberFilter = [
    { value: "all", label: locale === "zh" ? "全部角色" : "All roles" },
    { value: "admin", label: "Admin" },
    { value: "ops", label: "Ops" },
  ];

  const refunds: ScenarioDef = {
    id: "refunds",
    title: { zh: "退款审批", en: "Refund approval" },
    prompt: {
      zh: "用 @palmpay/ui 生成退款审批页：标题、统计卡、筛选、待办列表和审批表格",
      en: "Build a refund approval page with @palmpay/ui: header, stats, filters, todo list and table",
    },
    blocks: [
      {
        id: "header",
        adding: { zh: "正在添加标题", en: "Adding header" },
        wire: (
          <WireCard className="ai-wire-header">
            <WireBars
              lines={[
                { w: 72, h: 6 },
                { w: "48%", h: 12 },
                { w: "70%", h: 6 },
              ]}
            />
            <span className="ai-wire-btn" />
          </WireCard>
        ),
        real: (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono text-[9px] tracking-[0.14em] text-[var(--ff-subtle)] uppercase">
                Finance · Refunds
              </div>
              <div className="mt-0.5 text-[15px] leading-tight tracking-[-0.02em] text-[var(--ff-fg)]">
                {locale === "zh" ? "退款审批队列" : "Refund approval queue"}
              </div>
              <div className="mt-0.5 text-[10.5px] text-[var(--ff-muted)]">
                {locale === "zh"
                  ? "优先处理高额与超时单据"
                  : "Prioritize high-value and overdue cases"}
              </div>
            </div>
            <Button size="sm" tabIndex={-1} className="shrink-0 text-[11px]">
              <PlusIcon className="size-3.5" />
              {locale === "zh" ? "新建" : "New"}
            </Button>
          </div>
        ),
      },
      {
        id: "stats",
        adding: { zh: "正在添加统计卡", en: "Adding stats" },
        wire: (
          <div className="grid grid-cols-3 gap-1.5">
            {[1, 2, 3].map((i) => (
              <WireCard key={i} className="ai-wire-stat">
                <WireBars lines={[{ w: "42%" }, { w: "68%", h: 10 }, { w: "36%", h: 5 }]} />
              </WireCard>
            ))}
          </div>
        ),
        real: (
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { label: locale === "zh" ? "待审批" : "Pending", value: "24", delta: "+3" },
                { label: locale === "zh" ? "复核中" : "In review", value: "7", delta: "-1" },
                { label: locale === "zh" ? "今日通过" : "Approved", value: "61", delta: "+12" },
              ] as const
            ).map((item) => (
              <Card
                key={item.label}
                size="sm"
                className="gap-1 bg-[var(--ff-surface-3)] py-2 shadow-none"
              >
                <CardContent className="px-2.5">
                  <div className="text-[10px] text-[var(--ff-subtle)]">{item.label}</div>
                  <div className="pp-tabular-nums mt-0.5 text-[15px] font-medium text-[var(--ff-fg)]">
                    {item.value}
                  </div>
                  <div className="text-[9.5px] text-success">{item.delta}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        ),
      },
      {
        id: "toolbar",
        adding: { zh: "正在添加筛选", en: "Adding filters" },
        wire: (
          <WireCard className="ai-wire-toolbar">
            <span className="ai-wire-dot" />
            <WireBars lines={[{ w: "38%" }]} />
            <span className="ai-wire-select" />
          </WireCard>
        ),
        real: (
          <div className="flex items-center gap-1.5">
            <div className="relative min-w-0 flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-[var(--ff-subtle)]" />
              <Input
                size="sm"
                readOnly
                tabIndex={-1}
                placeholder={locale === "zh" ? "搜索商户或单号" : "Search merchant or ID"}
                className="pl-7 text-[11px]"
              />
            </div>
            <Select items={refundFilter} defaultValue="all">
              <SelectTrigger size="sm" tabIndex={-1} className="w-[92px] text-[11px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {refundFilter.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ),
      },
      {
        id: "list",
        adding: { zh: "正在添加列表", en: "Adding list" },
        wire: (
          <WireCard className="ai-wire-list">
            {[1, 2].map((i) => (
              <span key={i} className="ai-wire-list-row">
                <span className="ai-wire-avatar" />
                <WireBars lines={[{ w: "55%" }, { w: "38%", h: 5 }]} />
              </span>
            ))}
          </WireCard>
        ),
        real: (
          <ItemGroup className="gap-1">
            {(
              [
                {
                  title: locale === "zh" ? "超时待审 · Northline" : "Overdue · Northline",
                  desc: locale === "zh" ? "已等待 18 小时" : "Waiting 18h",
                },
                {
                  title: locale === "zh" ? "高额复核 · Kola" : "High value · Kola",
                  desc: locale === "zh" ? "金额超过阈值" : "Above risk threshold",
                },
              ] as const
            ).map((item) => (
              <Item
                key={item.title}
                variant="outline"
                size="xs"
                className="bg-[var(--ff-surface-3)]"
              >
                <ItemMedia variant="icon">
                  <span className="size-1.5 rounded-full bg-warning" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle className="text-[11px]">{item.title}</ItemTitle>
                  <ItemDescription className="text-[10px]">{item.desc}</ItemDescription>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        ),
      },
      {
        id: "table",
        adding: { zh: "正在添加表格", en: "Adding table" },
        wire: (
          <WireCard className="ai-wire-table">
            <span className="ai-wire-table-head" />
            <span className="ai-wire-table-row" style={{ top: 34 }} />
            <span className="ai-wire-table-row" style={{ top: 58 }} />
            <span className="ai-wire-table-row" style={{ top: 82 }} />
          </WireCard>
        ),
        real: (
          <div className="ai-table-shell overflow-hidden rounded-lg border border-[var(--ff-hairline)]">
            <Table className="text-[11px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead style={{ height: 26 }} className="px-2 text-[10px]">
                    {locale === "zh" ? "商户" : "Merchant"}
                  </TableHead>
                  <TableHead style={{ height: 26 }} className="px-2 text-right text-[10px]">
                    {locale === "zh" ? "金额" : "Amount"}
                  </TableHead>
                  <TableHead style={{ height: 26 }} className="px-2 text-right text-[10px]">
                    {locale === "zh" ? "状态" : "Status"}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {REFUND_ROWS.map((row) => (
                  <TableRow key={row.id} className="hover:bg-transparent" style={{ height: 30 }}>
                    <TableCell className="px-2 py-1">
                      <span className="flex items-center gap-1.5">
                        <Avatar size="sm">
                          <AvatarFallback>{row.id}</AvatarFallback>
                        </Avatar>
                        <span className="truncate text-[11px]">{row.merchant}</span>
                      </span>
                    </TableCell>
                    <TableCell className="pp-tabular-nums px-2 py-1 text-right">
                      {row.amount}
                    </TableCell>
                    <TableCell className="px-2 py-1 text-right">
                      <Badge variant="outline" className="text-[9.5px] font-normal">
                        {statusLabel(row.status)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ),
      },
    ],
  };

  const orders: ScenarioDef = {
    id: "orders",
    title: { zh: "订单列表", en: "Order list" },
    prompt: {
      zh: "用 @palmpay/ui 做一个订单列表：页头、指标卡、近七日趋势图和最近订单表",
      en: "Build an order list with @palmpay/ui: header, metrics, 7-day trend chart and recent orders table",
    },
    blocks: [
      {
        id: "header",
        adding: { zh: "正在添加标题", en: "Adding header" },
        wire: (
          <WireCard className="ai-wire-header">
            <WireBars
              lines={[
                { w: 64, h: 6 },
                { w: "44%", h: 12 },
                { w: "62%", h: 6 },
              ]}
            />
            <span className="ai-wire-btn" />
          </WireCard>
        ),
        real: (
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-mono text-[9px] tracking-[0.14em] text-[var(--ff-subtle)] uppercase">
                Commerce · Orders
              </div>
              <div className="mt-0.5 text-[15px] leading-tight tracking-[-0.02em] text-[var(--ff-fg)]">
                {locale === "zh" ? "今日订单" : "Today's orders"}
              </div>
            </div>
            <Button size="sm" variant="outline" tabIndex={-1} className="text-[11px]">
              {locale === "zh" ? "导出" : "Export"}
            </Button>
          </div>
        ),
      },
      {
        id: "stats",
        adding: { zh: "正在添加统计卡", en: "Adding stats" },
        wire: (
          <div className="grid grid-cols-3 gap-1.5">
            {[1, 2, 3].map((i) => (
              <WireCard key={i} className="ai-wire-stat">
                <WireBars lines={[{ w: "40%" }, { w: "72%", h: 10 }]} />
              </WireCard>
            ))}
          </div>
        ),
        real: (
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { label: locale === "zh" ? "订单数" : "Orders", value: "1,286", delta: "+8.1%" },
                { label: locale === "zh" ? "成交额" : "GMV", value: "₦ 84.2m", delta: "+12%" },
                { label: locale === "zh" ? "客单价" : "AOV", value: "₦ 65.5k", delta: "+3.9%" },
              ] as const
            ).map((item) => (
              <Card
                key={item.label}
                size="sm"
                className="gap-1 bg-[var(--ff-surface-3)] py-2 shadow-none"
              >
                <CardContent className="px-2.5">
                  <div className="text-[10px] text-[var(--ff-subtle)]">{item.label}</div>
                  <div className="pp-tabular-nums mt-0.5 text-[14px] font-medium">{item.value}</div>
                  <div className="text-[9.5px] text-success">{item.delta}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        ),
      },
      {
        id: "chart",
        adding: { zh: "正在添加图表", en: "Adding chart" },
        wire: (
          <WireCard className="ai-wire-chart">
            <WireBars lines={[{ w: "36%" }, { w: "22%", h: 10 }]} />
            <span className="ai-wire-chart-bars">
              {[40, 62, 48, 78, 66, 54, 46].map((h, i) => (
                <span key={i} style={{ height: `${h}%` }} />
              ))}
            </span>
          </WireCard>
        ),
        real: (
          <Card size="sm" className="gap-1 bg-[var(--ff-surface-3)] py-2 shadow-none">
            <CardContent className="px-2.5">
              <div className="mb-1 flex items-baseline justify-between">
                <span className="text-[11px] font-medium text-[var(--ff-fg)]">
                  {locale === "zh" ? "近 7 日订单" : "Orders by day"}
                </span>
                <span className="pp-tabular-nums text-[10px] text-[var(--ff-subtle)]">1,286</span>
              </div>
              <ChartContainer
                config={{
                  orders: { label: locale === "zh" ? "订单" : "Orders", color: "var(--primary)" },
                }}
                className="aspect-auto h-[64px] w-full"
                initialDimension={{ width: 280, height: 64 }}
              >
                <BarChart accessibilityLayer data={ORDER_CHART}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={4}
                    fontSize={9}
                  />
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <Bar dataKey="orders" fill="var(--color-orders)" radius={3} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        ),
      },
      {
        id: "table",
        adding: { zh: "正在添加表格", en: "Adding table" },
        wire: (
          <WireCard className="ai-wire-table ai-wire-table-sm">
            <span className="ai-wire-table-head" />
            <span className="ai-wire-table-row" style={{ top: 30 }} />
            <span className="ai-wire-table-row" style={{ top: 50 }} />
            <span className="ai-wire-table-row" style={{ top: 70 }} />
          </WireCard>
        ),
        real: (
          <div className="ai-table-shell overflow-hidden rounded-lg border border-[var(--ff-hairline)]">
            <Table className="text-[11px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead style={{ height: 24 }} className="px-2 text-[10px]">
                    {locale === "zh" ? "买家" : "Buyer"}
                  </TableHead>
                  <TableHead style={{ height: 24 }} className="px-2 text-right text-[10px]">
                    {locale === "zh" ? "金额" : "Total"}
                  </TableHead>
                  <TableHead style={{ height: 24 }} className="px-2 text-right text-[10px]">
                    {locale === "zh" ? "状态" : "Status"}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ORDER_ROWS.map((row) => (
                  <TableRow key={row.id} className="hover:bg-transparent" style={{ height: 28 }}>
                    <TableCell className="px-2 py-0.5">{row.buyer}</TableCell>
                    <TableCell className="pp-tabular-nums px-2 py-0.5 text-right">
                      {row.total}
                    </TableCell>
                    <TableCell className="px-2 py-0.5 text-right">
                      <Badge
                        variant={row.status === "refund" ? "secondary" : "outline"}
                        className="text-[9.5px] font-normal"
                      >
                        {orderStatus(row.status)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ),
      },
    ],
  };

  const members: ScenarioDef = {
    id: "members",
    title: { zh: "成员管理", en: "Member admin" },
    prompt: {
      zh: "用 @palmpay/ui 生成成员管理页：标题、搜索筛选、角色概览和带头像的成员列表",
      en: "Build a member admin page with @palmpay/ui: header, search, role overview and avatar member list",
    },
    blocks: [
      {
        id: "header",
        adding: { zh: "正在添加标题", en: "Adding header" },
        wire: (
          <WireCard className="ai-wire-header">
            <WireBars
              lines={[
                { w: 70, h: 6 },
                { w: "50%", h: 12 },
                { w: "66%", h: 6 },
              ]}
            />
            <span className="ai-wire-btn" />
          </WireCard>
        ),
        real: (
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-mono text-[9px] tracking-[0.14em] text-[var(--ff-subtle)] uppercase">
                Workspace · People
              </div>
              <div className="mt-0.5 text-[15px] leading-tight tracking-[-0.02em] text-[var(--ff-fg)]">
                {locale === "zh" ? "成员与权限" : "Members & roles"}
              </div>
              <div className="mt-0.5 text-[10.5px] text-[var(--ff-muted)]">
                {locale === "zh"
                  ? "管理团队访问与角色分配"
                  : "Manage team access and role assignment"}
              </div>
            </div>
            <Button size="sm" tabIndex={-1} className="text-[11px]">
              <PlusIcon className="size-3.5" />
              {locale === "zh" ? "邀请" : "Invite"}
            </Button>
          </div>
        ),
      },
      {
        id: "toolbar",
        adding: { zh: "正在添加筛选", en: "Adding filters" },
        wire: (
          <WireCard className="ai-wire-toolbar">
            <span className="ai-wire-dot" />
            <WireBars lines={[{ w: "44%" }]} />
            <span className="ai-wire-select" />
          </WireCard>
        ),
        real: (
          <div className="flex items-center gap-1.5">
            <div className="relative min-w-0 flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-[var(--ff-subtle)]" />
              <Input
                size="sm"
                readOnly
                tabIndex={-1}
                placeholder={locale === "zh" ? "搜索姓名或邮箱" : "Search name or email"}
                className="pl-7 text-[11px]"
              />
            </div>
            <Select items={memberFilter} defaultValue="all">
              <SelectTrigger size="sm" tabIndex={-1} className="w-[96px] text-[11px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {memberFilter.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ),
      },
      {
        id: "stats",
        adding: { zh: "正在添加统计卡", en: "Adding stats" },
        wire: (
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((i) => (
              <WireCard key={i} className="ai-wire-stat ai-wire-stat-sm">
                <WireBars lines={[{ w: "60%" }, { w: "40%", h: 9 }]} />
              </WireCard>
            ))}
          </div>
        ),
        real: (
          <div className="grid grid-cols-4 gap-1.5">
            {(
              [
                { label: locale === "zh" ? "全部" : "All", value: "48" },
                { label: "Admin", value: "6" },
                { label: "Ops", value: "19" },
                { label: "Risk", value: "23" },
              ] as const
            ).map((item) => (
              <Card
                key={item.label}
                size="sm"
                className="gap-0.5 bg-[var(--ff-surface-3)] py-1.5 shadow-none"
              >
                <CardContent className="px-2">
                  <div className="text-[9.5px] text-[var(--ff-subtle)]">{item.label}</div>
                  <div className="pp-tabular-nums text-[13px] font-medium">{item.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        ),
      },
      {
        id: "list",
        adding: { zh: "正在添加列表", en: "Adding list" },
        wire: (
          <WireCard className="ai-wire-list">
            {[1, 2, 3].map((i) => (
              <span key={i} className="ai-wire-list-row">
                <span className="ai-wire-avatar" />
                <WireBars lines={[{ w: "50%" }, { w: "40%", h: 5 }]} />
                <span className="ai-wire-pill" />
              </span>
            ))}
          </WireCard>
        ),
        real: (
          <ItemGroup className="gap-1">
            {MEMBER_ROWS.map((row) => (
              <Item key={row.id} variant="outline" size="xs" className="bg-[var(--ff-surface-3)]">
                <ItemMedia variant="image">
                  <Avatar size="sm">
                    <AvatarFallback>{row.id}</AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent>
                  <ItemTitle className="text-[11px]">{row.name}</ItemTitle>
                  <ItemDescription className="text-[10px]">{row.mail}</ItemDescription>
                </ItemContent>
                <Badge variant="secondary" className="text-[9.5px]">
                  {row.role}
                </Badge>
              </Item>
            ))}
          </ItemGroup>
        ),
      },
    ],
  };

  return [refunds, orders, members];
}

function pickScenario(exclude?: ScenarioId): ScenarioId {
  const pool = exclude ? SCENARIO_IDS.filter((id) => id !== exclude) : SCENARIO_IDS;
  return pool[Math.floor(Math.random() * pool.length)] ?? "refunds";
}

function formatClock(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatLeft(ms: number, locale: Locale) {
  const sec = Math.max(1, Math.ceil(ms / 1000));
  return locale === "zh" ? `${sec}s` : `${sec}s left`;
}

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

function CursorGlyph() {
  return (
    <svg
      aria-hidden="true"
      width="15"
      height="17"
      viewBox="0 0 15 17"
      fill="none"
      className="ai-cursor-glyph"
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

function BlockFrame({
  state,
  showContent,
  wire,
  real,
  blockRef,
}: {
  state: "wire" | "active" | "done";
  showContent: boolean;
  wire: ReactNode;
  real: ReactNode;
  blockRef: (el: HTMLElement | null) => void;
}) {
  return (
    <div ref={blockRef} className="ai-block" data-state={state} data-content={showContent}>
      <div className="ai-wire" aria-hidden="true">
        {wire}
      </div>
      <div className="ai-real" data-live={showContent ? "true" : undefined}>
        {real}
      </div>
      {state === "active" ? <span className="ai-sweep" aria-hidden="true" /> : null}
    </div>
  );
}

export interface AiBuildStageProps {
  lang?: string;
}

export function AiBuildStage({ lang = "zh" }: AiBuildStageProps) {
  const locale: Locale = lang === "en" ? "en" : "zh";
  const t = UI[locale];
  const reducedMotion = useReducedMotion();
  const scenarios = useMemo(() => buildScenarios(locale), [locale]);

  const [scenarioId, setScenarioId] = useState<ScenarioId>(() => pickScenario());
  const [phase, setPhase] = useState<Phase>("typing");
  const [typed, setTyped] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [rects, setRects] = useState<Partial<Record<BlockId, Box>>>({});
  const [runId, setRunId] = useState(0);

  const canvasRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const blockRefs = useRef<Partial<Record<BlockId, HTMLElement | null>>>({});
  const buildStartedAt = useRef(0);

  const scenario = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0];
  const blocks = scenario.blocks;
  const total = blocks.length;
  const prompt = scenario.prompt[locale];
  const promptChars = useMemo(() => Array.from(prompt), [prompt]);

  const resetRun = useCallback(
    (nextId: ScenarioId, instantDone: boolean) => {
      setScenarioId(nextId);
      setTyped(
        instantDone
          ? Array.from((scenarios.find((s) => s.id === nextId) ?? scenarios[0]).prompt[locale])
              .length
          : 0
      );
      setActiveIndex(
        instantDone ? (scenarios.find((s) => s.id === nextId) ?? scenarios[0]).blocks.length - 1 : 0
      );
      setRevealed(instantDone);
      setElapsedMs(instantDone ? 6000 : 0);
      setPhase(instantDone ? "done" : "typing");
      setRunId((n) => n + 1);
      buildStartedAt.current = 0;
    },
    [locale, scenarios]
  );

  useEffect(() => {
    if (reducedMotion) return;

    if (phase === "typing") {
      if (typed >= promptChars.length) {
        const timer = window.setTimeout(() => setPhase("submit"), 280);
        return () => window.clearTimeout(timer);
      }
      const timer = window.setTimeout(() => setTyped((n) => n + 1), TYPE_MS);
      return () => window.clearTimeout(timer);
    }

    if (phase === "submit") {
      const timer = window.setTimeout(() => {
        buildStartedAt.current = performance.now();
        setActiveIndex(0);
        setRevealed(false);
        setPhase("building");
      }, SUBMIT_MS);
      return () => window.clearTimeout(timer);
    }

    if (phase === "building") {
      const revealTimer = window.setTimeout(() => setRevealed(true), BLOCK_MS * REVEAL_AT);
      const nextTimer = window.setTimeout(() => {
        if (activeIndex >= total - 1) {
          setElapsedMs(performance.now() - buildStartedAt.current);
          setPhase("done");
          return;
        }
        setActiveIndex((i) => i + 1);
        setRevealed(false);
      }, BLOCK_MS);
      return () => {
        window.clearTimeout(revealTimer);
        window.clearTimeout(nextTimer);
      };
    }
    return undefined;
  }, [phase, typed, promptChars.length, reducedMotion, activeIndex, total, runId]);

  useEffect(() => {
    if (phase !== "building" || reducedMotion) return;
    const id = window.setInterval(() => {
      if (!buildStartedAt.current) return;
      setElapsedMs(performance.now() - buildStartedAt.current);
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, reducedMotion, runId]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const measure = () => {
      const base = canvas.getBoundingClientRect();
      const next: Partial<Record<BlockId, Box>> = {};
      for (const block of blocks) {
        const el = blockRefs.current[block.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        next[block.id] = {
          x: rect.left - base.left,
          y: rect.top - base.top,
          w: rect.width,
          h: rect.height,
        };
      }
      setRects((prev) => {
        const ids = Object.keys(next) as BlockId[];
        const same = ids.every((id) => {
          const a = prev[id];
          const b = next[id];
          return (
            a &&
            b &&
            Math.abs(a.x - b.x) < 0.5 &&
            Math.abs(a.y - b.y) < 0.5 &&
            Math.abs(a.w - b.w) < 0.5 &&
            Math.abs(a.h - b.h) < 0.5
          );
        });
        return same ? prev : next;
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (pageRef.current) observer.observe(pageRef.current);
    Object.values(blockRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [blocks, scenarioId, phase, revealed, runId]);

  const setBlockRef = (id: BlockId) => (el: HTMLElement | null) => {
    blockRefs.current[id] = el;
  };

  const visualPhase: Phase = reducedMotion ? "done" : phase;
  const visualActiveIndex = reducedMotion ? total - 1 : activeIndex;

  const blockState = (index: number): "wire" | "active" | "done" => {
    if (visualPhase === "done") return "done";
    if (visualPhase === "typing" || visualPhase === "submit") return "wire";
    if (index < visualActiveIndex) return "done";
    if (index === visualActiveIndex) return "active";
    return "wire";
  };

  const contentVisible = (index: number) => {
    const state = blockState(index);
    if (state === "done") return true;
    if (state === "active") return reducedMotion || revealed;
    return false;
  };

  const progressPct = (() => {
    if (visualPhase === "done") return 100;
    if (visualPhase !== "building") return 0;
    const base = (visualActiveIndex / total) * 100;
    const within = (revealed ? 0.75 : 0.25) * (100 / total);
    return Math.min(99, Math.round(base + within));
  })();

  const activeBlock = blocks[Math.min(visualActiveIndex, total - 1)];
  const remainingMs = Math.max(0, total * BLOCK_MS - elapsedMs);
  const doneElapsed = elapsedMs || (reducedMotion ? 6000 : 0);

  const statusTitle =
    visualPhase === "done"
      ? scenario.title[locale]
      : visualPhase === "building"
        ? t.buildingTitle(Math.min(visualActiveIndex + 1, total), total)
        : t.waitingTitle;

  const statusSub =
    visualPhase === "done"
      ? t.doneSub(total, formatClock(doneElapsed))
      : visualPhase === "building"
        ? t.buildingSub(activeBlock.adding[locale], progressPct, formatLeft(remainingMs, locale))
        : t.waitingSub;

  const shownPrompt = visualPhase === "typing" ? promptChars.slice(0, typed).join("") : prompt;

  const activeBox = visualPhase === "building" ? rects[activeBlock.id] : undefined;

  // 光标跟在状态标签右侧外侧，避免压住区块内容
  const cursorPos = activeBox
    ? {
        x: Math.min(activeBox.x + 132, activeBox.x + Math.max(activeBox.w - 12, 48)),
        y: Math.max(2, activeBox.y - 26),
      }
    : null;

  const showAgent = Boolean(cursorPos) && visualPhase === "building";

  const handleRefresh = () => {
    if (visualPhase !== "done") return;
    resetRun(pickScenario(scenarioId), reducedMotion);
  };

  return (
    <div className="ai-stage" data-phase={visualPhase} data-scenario={scenarioId}>
      <p className="sr-only" aria-live="polite">
        {t.a11y} {statusTitle}. {statusSub}.
      </p>

      <div className="ai-stage-frame">
        <div className="ai-status">
          <div className="ai-status-main">
            <span className="ai-status-icon" aria-hidden="true">
              <SparklesIcon className="size-3.5" />
            </span>
            <div className="min-w-0">
              <div className="ai-status-title">{statusTitle}</div>
              <div className="ai-status-sub">{statusSub}</div>
            </div>
          </div>
          {visualPhase === "done" ? (
            <Button size="sm" variant="outline" className="ai-refresh" onClick={handleRefresh}>
              <RefreshIcon className="size-3.5" />
              {t.refresh}
            </Button>
          ) : null}
        </div>

        <div className="ai-prompt" data-pressed={visualPhase === "submit" || undefined}>
          <span className="ai-prompt-icon" aria-hidden="true">
            <SparklesIcon className="size-3.5" />
          </span>
          <span className="ai-prompt-text" data-placeholder={shownPrompt ? undefined : "true"}>
            {shownPrompt || (locale === "zh" ? "描述要生成的页面…" : "Describe the page…")}
            {visualPhase === "typing" ? <span className="ai-caret" /> : null}
          </span>
          {visualPhase === "typing" || visualPhase === "submit" ? (
            <span className="ai-prompt-actions">
              <kbd className="ai-kbd" data-pressed={visualPhase === "submit"}>
                {t.enter}
              </kbd>
              <Button
                size="sm"
                tabIndex={-1}
                className="ai-send size-6 p-0"
                data-pressed={visualPhase === "submit"}
                aria-hidden="true"
              >
                <ArrowUpRightIcon className="size-3.5" />
              </Button>
            </span>
          ) : null}
        </div>

        <div ref={canvasRef} className="ai-stage-canvas" inert aria-hidden="true">
          <div ref={pageRef} className="ai-page" data-scenario={scenarioId}>
            {blocks.map((block, index) => {
              const state = blockState(index);
              return (
                <BlockFrame
                  key={`${scenarioId}-${block.id}-${runId}`}
                  state={state}
                  showContent={contentVisible(index)}
                  wire={block.wire}
                  real={block.real}
                  blockRef={setBlockRef(block.id)}
                />
              );
            })}
          </div>

          {visualPhase === "building" && activeBox ? (
            <>
              <span
                className="ai-active-ring"
                style={{
                  left: activeBox.x - 3,
                  top: activeBox.y - 3,
                  width: activeBox.w + 6,
                  height: activeBox.h + 6,
                }}
              />
              <span className="ai-active-label" style={{ left: activeBox.x, top: activeBox.y }}>
                {activeBlock.adding[locale]}
              </span>
            </>
          ) : null}

          {showAgent && cursorPos ? (
            <span
              className="ai-cursor"
              data-in="true"
              data-active="true"
              style={
                {
                  left: cursorPos.x,
                  top: cursorPos.y,
                  "--c": AGENT_COLOR,
                } as CSSProperties
              }
            >
              <CursorGlyph />
              <span className="ai-cursor-label">Agent</span>
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
