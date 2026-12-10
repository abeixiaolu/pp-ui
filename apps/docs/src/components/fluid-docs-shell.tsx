import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Button,
  FluidHoverHighlight,
  ScrollArea,
  Tooltip,
  TooltipProvider,
  useFluidHover,
  useRegisterFluidHoverItem,
} from "@palmpay/ui";
import { Keyboard, Menu, PanelLeft, PanelRight, Search, X } from "lucide-react";
import { PalmLogoMark } from "@/components/palm-logo";
import { SettingsPanel } from "@/components/settings-panel";
import { useDocsSettings } from "@/lib/docs-settings";
import { RightRailProvider, RightRailTarget } from "@/lib/right-rail";
import type { DocLocale, NavGroup, NavItem } from "@/lib/docs-source";
import { useAnimatedPresence } from "@/lib/use-animated-presence";

export interface FluidDocsShellProps {
  locale: DocLocale;
  groups: NavGroup[];
  children: ReactNode;
}

const LABELS = {
  zh: {
    search: "搜索",
    home: "返回首页",
    menu: "菜单",
    closeMenu: "关闭菜单",
    shortcuts: "快捷键",
    collapseLeft: "收起侧栏",
    expandLeft: "展开侧栏",
    collapseRight: "收起属性面板",
    expandRight: "展开属性面板",
  },
  en: {
    search: "Search",
    home: "Home",
    menu: "Menu",
    closeMenu: "Close menu",
    shortcuts: "Shortcuts",
    collapseLeft: "Collapse sidebar",
    expandLeft: "Expand sidebar",
    collapseRight: "Collapse properties",
    expandRight: "Expand properties",
  },
} as const;

function FluidLabel({ text, active }: { text: string; active?: boolean }) {
  return (
    <span className="text-site-body inline-grid min-w-0 text-left">
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 truncate"
        style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
      >
        {text}
      </span>
      <span
        className={`col-start-1 row-start-1 truncate transition-[color,font-variation-settings] duration-75 ${
          active ? "text-(--ff-fg)" : "text-(--ff-muted) group-hover/nav:text-(--ff-fg)"
        }`}
        style={{
          fontVariationSettings: active ? "'wght' 550, 'opsz' 18" : "'wght' 400, 'opsz' 14",
        }}
      >
        {text}
      </span>
    </span>
  );
}

function FluidNavRow({
  index,
  registerItem,
  item,
  active,
  onNavigate,
}: {
  index: number;
  registerItem: (index: number, element: HTMLElement | null) => void;
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  useRegisterFluidHoverItem(registerItem, index, ref);

  return (
    <li ref={ref} className="relative z-10">
      <Link
        to={item.url as never}
        activeOptions={{ exact: true }}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        title={item.title}
        className="group/nav relative flex h-8 w-full items-center gap-2 rounded-[min(var(--ff-radius),8px)] pl-2 outline-none focus-visible:ring-1 focus-visible:ring-primary"
      >
        <FluidLabel text={item.title} active={active} />
      </Link>
    </li>
  );
}

function ProximityNavGroup({
  group,
  pathname,
  onNavigate,
}: {
  group: NavGroup;
  pathname: string;
  onNavigate?: () => void;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const hover = useFluidHover(listRef);

  return (
    <div className={`flex flex-col p-2 ${group.label ? "pt-4" : ""}`}>
      {group.label && (
        <>
          <div className="mb-1 flex h-8 items-center gap-2 px-2 select-none">
            <span
              className="text-site-caption text-(--ff-fg)"
              style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
            >
              {group.label}
            </span>
            <span className="text-site-caption ml-auto flex h-5 min-w-5 items-center justify-center px-1 tabular-nums text-(--ff-muted)">
              {group.items.length}
            </span>
          </div>
          <div aria-hidden className="mb-1 ml-2 mr-3 h-px shrink-0 bg-(--ff-hairline)" />
        </>
      )}
      <ul ref={listRef} className="relative flex flex-col gap-0.5 select-none" {...hover.handlers}>
        <FluidHoverHighlight
          activeIndex={hover.activeIndex}
          itemRects={hover.itemRects}
          isMeasured={hover.isMeasured}
          session={hover.session}
          className="z-0 rounded-[min(var(--ff-radius),8px)] bg-(--ff-hover)"
        />
        {group.items.map((item, index) => (
          <FluidNavRow
            key={item.url}
            index={index}
            registerItem={hover.registerItem}
            item={item}
            active={pathname === item.url}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
    </div>
  );
}

export function FluidDocsShell({ locale, groups, children }: FluidDocsShellProps) {
  const location = useLocation();
  const pathname = location.pathname;
  const {
    leftRailOpen,
    setLeftRailOpen,
    toggleLeftRail,
    rightRailOpen,
    setRightRailOpen,
    toggleRightRail,
    searchOpen,
    shortcutsOpen,
    setSearchOpen,
    setShortcutsOpen,
  } = useDocsSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobilePresence = useAnimatedPresence(mobileOpen, 160);
  const t = LABELS[locale];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (searchOpen || shortcutsOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "[") {
        e.preventDefault();
        toggleLeftRail(true);
      } else if (e.key === "]") {
        e.preventDefault();
        toggleRightRail(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen, shortcutsOpen, toggleLeftRail, toggleRightRail]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <TooltipProvider>
      <RightRailProvider>
        <div className="relative flex min-h-dvh w-full bg-(--ff-bg) text-(--ff-fg)">
          <Tooltip content={t.expandLeft} shortcut="[" side="right" disabled={leftRailOpen}>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setLeftRailOpen(true)}
              aria-label={t.expandLeft}
              aria-keyshortcuts="["
              tabIndex={leftRailOpen ? -1 : 0}
              className={`fixed top-4 left-4 z-40 hidden size-8 rounded-[min(var(--ff-radius),8px)] bg-(--ff-bg)/70 backdrop-blur-md transition-[opacity,transform,color,background-color] duration-200 xl:inline-flex [&_svg]:size-4 ${
                leftRailOpen
                  ? "pointer-events-none -translate-x-2 opacity-0"
                  : "translate-x-0 opacity-100"
              }`}
            >
              <PanelLeft />
            </Button>
          </Tooltip>

          <Tooltip content={t.expandRight} shortcut="]" side="left" disabled={rightRailOpen}>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setRightRailOpen(true)}
              aria-label={t.expandRight}
              aria-keyshortcuts="]"
              tabIndex={rightRailOpen ? -1 : 0}
              className={`fixed top-4 right-4 z-40 hidden size-8 rounded-[min(var(--ff-radius),8px)] bg-(--ff-bg)/70 backdrop-blur-md transition-[opacity,transform,color,background-color] duration-200 xl:inline-flex [&_svg]:size-4 ${
                rightRailOpen
                  ? "pointer-events-none translate-x-2 opacity-0"
                  : "translate-x-0 opacity-100"
              }`}
            >
              <PanelRight />
            </Button>
          </Tooltip>

          <aside
            aria-label="Documentation navigation"
            aria-hidden={!leftRailOpen}
            className={`ff-rail sticky top-0 ml-2 hidden h-dvh shrink-0 self-start flex-col xl:flex ${
              leftRailOpen
                ? "w-64 translate-x-0 opacity-100"
                : "pointer-events-none ml-0 w-0 -translate-x-3 overflow-hidden opacity-0"
            }`}
          >
            <ScrollArea
              className="h-full"
              viewportClassName="scroll-fade py-2 [&>div]:block! [&>div]:min-w-0!"
            >
              <div className="flex min-h-full w-64 flex-col justify-between">
                <div className="flex flex-col">
                  <div className="flex h-8 items-center justify-between px-4">
                    <Link
                      to="/$lang"
                      params={{ lang: locale }}
                      activeOptions={{ exact: true }}
                      tabIndex={leftRailOpen ? 0 : -1}
                      className="text-site-body inline-flex items-center gap-2 outline-none focus-visible:ring-1 focus-visible:ring-primary"
                      style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
                    >
                      <PalmLogoMark className="size-5" />
                      <span>Palm UI</span>
                    </Link>
                    <Tooltip
                      content={t.collapseLeft}
                      shortcut="["
                      side="right"
                      disabled={!leftRailOpen}
                    >
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setLeftRailOpen(false)}
                        aria-label={t.collapseLeft}
                        aria-keyshortcuts="["
                        tabIndex={leftRailOpen ? 0 : -1}
                        className="size-7 rounded-[min(var(--ff-radius),8px)] [&_svg]:size-3.5"
                      >
                        <PanelLeft />
                      </Button>
                    </Tooltip>
                  </div>

                  <div className="p-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      leadingIcon={<Search className="size-3.5" />}
                      shortcut="Mod+K"
                      onClick={() => setSearchOpen(true)}
                      tabIndex={leftRailOpen ? 0 : -1}
                      className="h-8 w-full justify-start gap-2 rounded-[min(var(--ff-radius),8px)] px-2 text-site-body [&_svg]:size-3.5"
                    >
                      <span className="flex-1 truncate text-left">{t.search}</span>
                    </Button>
                  </div>

                  {groups.map((group, idx) => (
                    <ProximityNavGroup
                      key={`${group.label}-${idx}`}
                      group={group}
                      pathname={pathname}
                    />
                  ))}
                </div>

                <div className="mt-8 flex items-center justify-between px-4 pb-3 text-site-caption text-(--ff-muted)">
                  <Link
                    to="/$lang"
                    params={{ lang: locale }}
                    activeOptions={{ exact: true }}
                    tabIndex={leftRailOpen ? 0 : -1}
                    className="transition-colors hover:text-(--ff-fg)"
                  >
                    ← {t.home}
                  </Link>
                  <div className="flex items-center gap-2">
                    <Tooltip content={t.shortcuts} shortcut="?" side="top" disabled={!leftRailOpen}>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setShortcutsOpen(true)}
                        aria-label={t.shortcuts}
                        aria-keyshortcuts="?"
                        tabIndex={leftRailOpen ? 0 : -1}
                        className="rounded-[min(var(--ff-radius),6px)] [&_svg]:size-3.5"
                      >
                        <Keyboard />
                      </Button>
                    </Tooltip>
                    <a
                      href="/llms.txt"
                      target="_blank"
                      rel="noreferrer"
                      tabIndex={leftRailOpen ? 0 : -1}
                      className="font-mono transition-colors hover:text-(--ff-fg)"
                    >
                      llms.txt ↗
                    </a>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </aside>

          <main className="relative flex min-h-dvh min-w-0 flex-1 flex-col bg-(--ff-bg)">
            <Tooltip content={t.menu} side="right">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setMobileOpen(true)}
                aria-label={t.menu}
                className="fixed top-4 left-4 z-40 hidden size-8 rounded-[min(var(--ff-radius),8px)] bg-(--ff-bg)/70 backdrop-blur-md max-xl:inline-flex [&_svg]:size-4"
              >
                <Menu />
              </Button>
            </Tooltip>
            <Tooltip content={t.search} side="left">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setSearchOpen(true)}
                aria-label={t.search}
                aria-keyshortcuts="Meta+K"
                className="fixed top-4 right-4 z-40 hidden size-8 rounded-[min(var(--ff-radius),8px)] bg-(--ff-bg)/70 backdrop-blur-md max-xl:inline-flex [&_svg]:size-4"
              >
                <Search />
              </Button>
            </Tooltip>

            {children}
          </main>

          <aside
            aria-label="Live settings"
            aria-hidden={!rightRailOpen}
            className={`ff-rail sticky top-4 mt-4 hidden h-[calc(100svh-2rem)] shrink-0 self-start flex-col xl:flex ${
              rightRailOpen
                ? "mr-3 w-66 translate-x-0 opacity-100"
                : "pointer-events-none mr-0 w-0 translate-x-3 overflow-hidden opacity-0"
            }`}
          >
            <ScrollArea
            className="h-full"
            viewportClassName="scroll-fade pb-4 [&>div]:block! [&>div]:min-w-0!"
            >
              <div className="flex w-66 flex-col">
                <SettingsPanel
                  locale={locale}
                  headerAction={
                    <Tooltip
                      content={t.collapseRight}
                      shortcut="]"
                      side="left"
                      disabled={!rightRailOpen}
                    >
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setRightRailOpen(false)}
                        aria-label={t.collapseRight}
                        aria-keyshortcuts="]"
                        tabIndex={rightRailOpen ? 0 : -1}
                        className="size-7 rounded-[min(var(--ff-radius),8px)] [&_svg]:size-3.5"
                      >
                        <PanelRight />
                      </Button>
                    </Tooltip>
                  }
                />
                <RightRailTarget />
              </div>
            </ScrollArea>
          </aside>

          {mobilePresence.mounted && (
            <div className="fixed inset-0 z-50 flex xl:hidden">
              <div
                aria-hidden="true"
                onClick={() => setMobileOpen(false)}
                className={`ff-backdrop fixed inset-0 bg-black/40 dark:bg-black/80 ${mobilePresence.stateClass}`}
              />
              <dialog
                open
                aria-modal="true"
                aria-label={t.menu}
                className={`ff-drawer relative z-10 m-0 flex h-full w-72 max-w-[88vw] flex-col overflow-hidden border-0 bg-(--ff-bg) p-0 text-(--ff-fg) shadow-2xl ${mobilePresence.stateClass}`}
              >
                <div className="flex shrink-0 items-center justify-between px-4 pt-4 pb-2">
                  <span
                    className="text-site-title leading-none text-(--ff-fg)"
                    style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
                  >
                    {locale === "zh" ? "自定义主题" : "Make them yours"}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setMobileOpen(false)}
                    aria-label={t.closeMenu}
                    className="size-7 rounded-[min(var(--ff-radius),8px)] [&_svg]:size-4"
                  >
                    <X />
                  </Button>
                </div>

                <ScrollArea
                  className="min-h-0 flex-1"
                  viewportClassName="scroll-fade pb-4 [&>div]:block! [&>div]:min-w-0!"
                >
                  <div className="flex flex-col">
                    <div className="px-4 pb-4">
                      <SettingsPanel locale={locale} />
                    </div>
                    <div aria-hidden className="mx-4 mb-2 h-px shrink-0 bg-(--ff-hairline)" />
                    {groups.map((group, idx) => (
                      <ProximityNavGroup
                        key={`m-${group.label}-${idx}`}
                        group={group}
                        pathname={pathname}
                        onNavigate={() => setMobileOpen(false)}
                      />
                    ))}
                  </div>
                </ScrollArea>
              </dialog>
            </div>
          )}
        </div>
      </RightRailProvider>
    </TooltipProvider>
  );
}
