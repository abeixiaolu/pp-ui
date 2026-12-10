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
  { value: "all", label: "All" },
  { value: "actions", label: "Actions" },
  { value: "go", label: "Go to" },
  { value: "help", label: "Help" },
] as const;

const DEMO_COMMANDS: readonly DemoCommand[] = [
  {
    id: "calendar",
    group: "Suggested",
    tab: "go",
    label: "Calendar",
    action: "Open calendar",
    description: "Today",
    icon: <Calendar className="size-4" />,
  },
  {
    id: "emoji",
    group: "Suggested",
    tab: "go",
    label: "Emoji",
    action: "Open emoji picker",
    description: "Search emoji",
    icon: <Smile className="size-4" />,
  },
  {
    id: "calculator",
    group: "Suggested",
    tab: "go",
    label: "Calculator",
    action: "Open calculator",
    description: "Open calculator",
    icon: <Calculator className="size-4" />,
  },
  {
    id: "new-file",
    group: "Actions",
    tab: "actions",
    label: "New file",
    action: "New file",
    description: "Blank document",
    shortcut: "⌘N",
    icon: <FilePlus className="size-4" />,
  },
  {
    id: "theme",
    group: "Actions",
    tab: "actions",
    label: "Toggle dark mode",
    action: "Switch theme",
    description: "System / Light / Dark",
    shortcut: "⌘⇧L",
    icon: <Moon className="size-4" />,
  },
  {
    id: "settings",
    group: "Go to",
    tab: "go",
    label: "Settings",
    action: "Open settings",
    description: "Account and workspace",
    shortcut: "⌘,",
    icon: <Settings className="size-4" />,
  },
  {
    id: "search",
    group: "Go to",
    tab: "go",
    label: "Global search",
    action: "Open search",
    description: "Files, settings and help",
    shortcut: "⌘⇧F",
    icon: <Search className="size-4" />,
  },
  {
    id: "help",
    group: "Help",
    tab: "help",
    label: "Help center",
    action: "Open help",
    description: "Documentation and shortcuts",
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
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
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
        placeholder="Type a command or search…"
      />
      {showTabs ? (
        <CommandMenuTabs tabs={[...TABS]} value={tab} onValueChange={onTabChange} />
      ) : null}
      <CommandMenuList>
        {groups.length === 0 ? (
          <CommandMenuEmpty>No matching commands</CommandMenuEmpty>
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
          { label: "Select", keys: ["↑", "↓"] },
          ...(showTabs ? [{ label: "Tabs", keys: ["←", "→"] as const }] : []),
          { label: "Close", keys: "Esc" },
        ]}
      />
    </>
  );
}

export function CommandMenuInlineDemo() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");

  return (
    <DemoBox code={INLINE_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <CommandMenu className="w-full max-w-xl rounded-pp-lg border border-solid border-edge-normal bg-container shadow-pp-sm">
        <CommandMenuPanel
          query={query}
          onQueryChange={setQuery}
          tab={tab}
          onTabChange={setTab}
          onSelect={() => {}}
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
          Open command menu
        </Button>
        {selectedAction ? (
          <span className="text-pp-sm text-assist">Last command: {selectedAction}</span>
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
