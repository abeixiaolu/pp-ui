"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  Button,
  CommandMenu,
  CommandMenuDialog,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  CommandMenuTabs,
} from "@palmpay/ui";
import {
  Calculator,
  Calendar,
  FilePlus,
  HelpCircle,
  Moon,
  Search,
  Settings,
  Smile,
} from "lucide-react";
import { DemoBox } from "../demo-box";

interface DemoCommand {
  id: string;
  group: string;
  tab: string;
  label: string;
  action: string;
  description: string;
  shortcut?: string;
  icon: ReactNode;
}

const TABS = [
  { value: "all", label: "全部" },
  { value: "actions", label: "操作" },
  { value: "go", label: "前往" },
  { value: "help", label: "帮助" },
] as const;

const DEMO_COMMANDS: readonly DemoCommand[] = [
  {
    id: "calendar",
    group: "推荐",
    tab: "go",
    label: "日历",
    action: "打开日历",
    description: "今天",
    icon: <Calendar className="size-4" />,
  },
  {
    id: "emoji",
    group: "推荐",
    tab: "go",
    label: "表情",
    action: "打开表情",
    description: "搜索表情",
    icon: <Smile className="size-4" />,
  },
  {
    id: "calculator",
    group: "推荐",
    tab: "go",
    label: "计算器",
    action: "打开计算器",
    description: "打开计算器",
    icon: <Calculator className="size-4" />,
  },
  {
    id: "new-file",
    group: "操作",
    tab: "actions",
    label: "新建文件",
    action: "新建文件",
    description: "空白文档",
    shortcut: "⌘N",
    icon: <FilePlus className="size-4" />,
  },
  {
    id: "theme",
    group: "操作",
    tab: "actions",
    label: "切换深色模式",
    action: "切换主题",
    description: "跟随系统 / 浅色 / 深色",
    shortcut: "⌘⇧L",
    icon: <Moon className="size-4" />,
  },
  {
    id: "settings",
    group: "前往",
    tab: "go",
    label: "设置",
    action: "打开设置",
    description: "账号与工作区",
    shortcut: "⌘,",
    icon: <Settings className="size-4" />,
  },
  {
    id: "search",
    group: "前往",
    tab: "go",
    label: "全局搜索",
    action: "打开搜索",
    description: "文件、设置与帮助",
    shortcut: "⌘⇧F",
    icon: <Search className="size-4" />,
  },
  {
    id: "help",
    group: "帮助",
    tab: "help",
    label: "帮助中心",
    action: "打开帮助",
    description: "文档与快捷键",
    icon: <HelpCircle className="size-4" />,
  },
];

function filterCommands(query: string, tab: string) {
  const keyword = query.trim().toLowerCase();
  return DEMO_COMMANDS.filter((item) => {
    if (tab !== "all" && item.tab !== tab) return false;
    if (!keyword) return true;
    return (
      item.label.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword) ||
      item.action.toLowerCase().includes(keyword)
    );
  });
}

function groupCommands(items: readonly DemoCommand[]) {
  const map = new Map<string, DemoCommand[]>();
  for (const item of items) {
    const list = map.get(item.group) ?? [];
    list.push(item);
    map.set(item.group, list);
  }
  return [...map.entries()];
}

const INLINE_CODE = `import { useMemo, useState } from "react";
import {
  CommandMenu,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  CommandMenuTabs,
} from "@palmpay/ui";
import { Calendar, FilePlus, Moon, Settings } from "lucide-react";

export function CommandMenuInlineDemo() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  // …
}`;

const DIALOG_CODE = `import { useMemo, useState } from "react";
import {
  Button,
  CommandMenu,
  CommandMenuDialog,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  CommandMenuTabs,
} from "@palmpay/ui";

export function CommandMenuDialogDemo() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  // …
}`;

function CommandMenuPanel({
  query,
  onQueryChange,
  tab,
  onTabChange,
  onSelect,
  showTabs = true,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  tab: string;
  onTabChange: (value: string) => void;
  onSelect: (item: DemoCommand) => void;
  showTabs?: boolean;
}) {
  const filtered = useMemo(() => filterCommands(query, tab), [query, tab]);
  const groups = useMemo(() => groupCommands(filtered), [filtered]);

  return (
    <>
      <CommandMenuInput
        value={query}
        onValueChange={onQueryChange}
        placeholder="输入命令或搜索…"
      />
      {showTabs ? (
        <CommandMenuTabs tabs={[...TABS]} value={tab} onValueChange={onTabChange} />
      ) : null}
      <CommandMenuList>
        {groups.length === 0 ? (
          <CommandMenuEmpty>没有匹配的命令</CommandMenuEmpty>
        ) : (
          groups.map(([group, items]) => (
            <CommandMenuGroup key={group} heading={group}>
              {items.map((item) => (
                <CommandMenuItem
                  key={item.id}
                  icon={item.icon}
                  description={item.description}
                  shortcut={item.shortcut}
                  action={item.action}
                  onSelect={() => onSelect(item)}
                >
                  {item.label}
                </CommandMenuItem>
              ))}
            </CommandMenuGroup>
          ))
        )}
      </CommandMenuList>
      <CommandMenuFooter
        hints={[
          { label: "选择", keys: ["↑", "↓"] },
          ...(showTabs ? [{ label: "标签", keys: ["←", "→"] as const }] : []),
          { label: "关闭", keys: "Esc" },
        ]}
      />
    </>
  );
}

export function CommandMenuInlineDemo() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  return (
    <DemoBox code={INLINE_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <CommandMenu className="w-full max-w-xl rounded-pp-lg border border-solid border-edge-normal bg-container shadow-pp-sm">
        <CommandMenuPanel
          query={query}
          onQueryChange={setQuery}
          tab={tab}
          onTabChange={setTab}
          onSelect={(item) => setSelectedAction(item.action)}
        />
      </CommandMenu>
    </DemoBox>
  );
}

export function CommandMenuDialogDemo() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  return (
    <DemoBox code={DIALOG_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-col items-center gap-2">
        <Button variant="secondary" shortcut="⌘K" onClick={() => setOpen(true)}>
          打开命令面板
        </Button>
        {selectedAction ? (
          <span className="text-pp-sm text-assist">上次执行：{selectedAction}</span>
        ) : null}
      </div>
      <CommandMenuDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setQuery("");
            setTab("all");
          }
        }}
      >
        <CommandMenu>
          <CommandMenuPanel
            query={query}
            onQueryChange={setQuery}
            tab={tab}
            onTabChange={setTab}
            onSelect={(item) => {
              setSelectedAction(item.action);
              setOpen(false);
            }}
          />
        </CommandMenu>
      </CommandMenuDialog>
    </DemoBox>
  );
}
