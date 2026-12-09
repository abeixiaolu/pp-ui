"use client";

import { useMemo, useState } from "react";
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
  KbdGroup,
} from "@palmpay/ui";
import { DemoBox } from "../demo-box";

interface DemoCommand {
  id: string;
  group: string;
  label: string;
  description: string;
  shortcut?: string;
  badge?: string;
  disabled?: boolean;
}

const DEMO_COMMANDS: readonly DemoCommand[] = [
  {
    id: "create-payout",
    group: "快捷操作",
    label: "发起单笔代付",
    description: "创建新的商户出款指令并提交复核",
    shortcut: "⌘P",
  },
  {
    id: "export-settlement",
    group: "快捷操作",
    label: "导出结算明细",
    description: "下载最近 30 天对账单（CSV / XLSX）",
    shortcut: "⌘E",
    badge: "常用",
  },
  {
    id: "freeze-account",
    group: "快捷操作",
    label: "冻结商户账户",
    description: "需要风控管理员权限方可执行",
    disabled: true,
  },
  {
    id: "api-keys",
    group: "页面导航",
    label: "开发者与密钥",
    description: "管理签名公钥、Webhook 与白名单 IP",
    shortcut: "⌘K",
  },
  {
    id: "team-roles",
    group: "页面导航",
    label: "成员与权限",
    description: "配置操作员角色及审批流策略",
    shortcut: "⌘U",
  },
];

const INLINE_CODE = `import { useMemo, useState } from "react";
import {
  CommandMenu,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  KbdGroup,
} from "@palmpay/ui";

export function CommandMenuInlineDemo() {
  const [query, setQuery] = useState("");
  const [lastSelected, setLastSelected] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return DEMO_COMMANDS;
    return DEMO_COMMANDS.filter(
      (item) =>
        item.label.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword)
    );
  }, [query]);

  const groups = useMemo(() => {
    const map = new Map<string, DemoCommand[]>();
    for (const item of filtered) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <CommandMenu className="w-full max-w-xl border border-solid border-edge-normal shadow-pp-sm">
      <CommandMenuInput
        value={query}
        onValueChange={setQuery}
        placeholder="输入命令或页面名称…"
      />
      <CommandMenuList>
        {groups.length === 0 ? (
          <CommandMenuEmpty />
        ) : (
          groups.map(([group, items]) => (
            <CommandMenuGroup key={group} heading={group}>
              {items.map((item) => (
                <CommandMenuItem
                  key={item.id}
                  description={item.description}
                  shortcut={item.shortcut}
                  disabled={item.disabled}
                  onSelect={() => setLastSelected(item.label)}
                >
                  {item.label}
                </CommandMenuItem>
              ))}
            </CommandMenuGroup>
          ))
        )}
      </CommandMenuList>
      <CommandMenuFooter>
        <span>{lastSelected ? \`已选择：\${lastSelected}\` : "使用方向键切换，Enter 确认"}</span>
        <KbdGroup keys={["↑", "↓", "↵"]} variant="subtle" />
      </CommandMenuFooter>
    </CommandMenu>
  );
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
  KbdGroup,
} from "@palmpay/ui";

export function CommandMenuDialogDemo() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [lastSelected, setLastSelected] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return DEMO_COMMANDS;
    return DEMO_COMMANDS.filter(
      (item) =>
        item.label.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword)
    );
  }, [query]);

  return (
    <>
      <Button variant="secondary" shortcut="⌘K" onClick={() => setOpen(true)}>
        打开命令面板
      </Button>
      <CommandMenuDialog open={open} onOpenChange={setOpen}>
        <CommandMenu>
          <CommandMenuInput
            value={query}
            onValueChange={setQuery}
            placeholder="搜索功能、交易或设置…"
            trailing={<KbdGroup keys="Esc" variant="subtle" />}
          />
          <CommandMenuList>
            {filtered.length === 0 ? (
              <CommandMenuEmpty />
            ) : (
              <CommandMenuGroup heading="推荐命令">
                {filtered.map((item) => (
                  <CommandMenuItem
                    key={item.id}
                    description={item.description}
                    shortcut={item.shortcut}
                    disabled={item.disabled}
                    onSelect={() => {
                      setLastSelected(item.label);
                      setOpen(false);
                    }}
                  >
                    {item.label}
                  </CommandMenuItem>
                ))}
              </CommandMenuGroup>
            )}
          </CommandMenuList>
          <CommandMenuFooter>
            <span>{lastSelected ? \`上次执行：\${lastSelected}\` : "输入关键词实时过滤"}</span>
            <KbdGroup keys={["↑", "↓", "↵"]} variant="subtle" />
          </CommandMenuFooter>
        </CommandMenu>
      </CommandMenuDialog>
    </>
  );
}`;

export function CommandMenuInlineDemo() {
  const [query, setQuery] = useState("");
  const [lastSelected, setLastSelected] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return DEMO_COMMANDS;
    return DEMO_COMMANDS.filter(
      (item) =>
        item.label.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword)
    );
  }, [query]);

  const groups = useMemo(() => {
    const map = new Map<string, DemoCommand[]>();
    for (const item of filtered) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <DemoBox code={INLINE_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <CommandMenu className="w-full max-w-xl border border-solid border-edge-normal shadow-pp-sm">
        <CommandMenuInput
          value={query}
          onValueChange={setQuery}
          placeholder="输入命令或页面名称…"
          trailing={
            query ? (
              <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
                清空
              </Button>
            ) : null
          }
        />
        <CommandMenuList>
          {groups.length === 0 ? (
            <CommandMenuEmpty />
          ) : (
            groups.map(([group, items]) => (
              <CommandMenuGroup key={group} heading={group}>
                {items.map((item) => (
                  <CommandMenuItem
                    key={item.id}
                    description={item.description}
                    shortcut={item.shortcut}
                    disabled={item.disabled}
                    badge={
                      item.badge ? (
                        <span className="rounded-pp-xs bg-primary-bg px-1.5 py-0.5 text-pp-body-compact font-medium text-primary">
                          {item.badge}
                        </span>
                      ) : null
                    }
                    onSelect={() => setLastSelected(item.label)}
                  >
                    {item.label}
                  </CommandMenuItem>
                ))}
              </CommandMenuGroup>
            ))
          )}
        </CommandMenuList>
        <CommandMenuFooter>
          <span>{lastSelected ? `已选择：${lastSelected}` : "使用方向键切换，Enter 确认"}</span>
          <KbdGroup keys={["↑", "↓", "↵"]} variant="subtle" />
        </CommandMenuFooter>
      </CommandMenu>
    </DemoBox>
  );
}

export function CommandMenuDialogDemo() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [lastSelected, setLastSelected] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return DEMO_COMMANDS;
    return DEMO_COMMANDS.filter(
      (item) =>
        item.label.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword)
    );
  }, [query]);

  return (
    <DemoBox code={DIALOG_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex flex-col items-center gap-2">
        <Button variant="secondary" shortcut="⌘K" onClick={() => setOpen(true)}>
          打开命令面板
        </Button>
        {lastSelected ? (
          <span className="text-pp-sm text-assist">上次执行：{lastSelected}</span>
        ) : null}
      </div>
      <CommandMenuDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
      >
        <CommandMenu>
          <CommandMenuInput
            value={query}
            onValueChange={setQuery}
            placeholder="搜索功能、交易或设置…"
            trailing={<KbdGroup keys="Esc" variant="subtle" />}
          />
          <CommandMenuList>
            {filtered.length === 0 ? (
              <CommandMenuEmpty />
            ) : (
              <CommandMenuGroup heading="推荐命令">
                {filtered.map((item) => (
                  <CommandMenuItem
                    key={item.id}
                    description={item.description}
                    shortcut={item.shortcut}
                    disabled={item.disabled}
                    onSelect={() => {
                      setLastSelected(item.label);
                      setOpen(false);
                    }}
                  >
                    {item.label}
                  </CommandMenuItem>
                ))}
              </CommandMenuGroup>
            )}
          </CommandMenuList>
          <CommandMenuFooter>
            <span>{lastSelected ? `上次执行：${lastSelected}` : "输入关键词实时过滤"}</span>
            <KbdGroup keys={["↑", "↓", "↵"]} variant="subtle" />
          </CommandMenuFooter>
        </CommandMenu>
      </CommandMenuDialog>
    </DemoBox>
  );
}
