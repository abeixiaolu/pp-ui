import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ScrollArea } from "@palmpay/ui";
import { Keyboard, Menu, PanelLeft, PanelRight, Search, X } from "lucide-react";
import { PalmLogoMark } from "@/components/palm-logo";
import { SettingsPanel } from "@/components/settings-panel";
import { useDocsSettings } from "@/lib/docs-settings";
import type { DocLocale, NavGroup } from "@/lib/docs-source";
import { formatModKey, useIsMac } from "@/lib/platform";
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
    shortcuts: "快捷键 ?",
    collapseLeft: "收起侧栏 [",
    expandLeft: "展开侧栏 [",
    collapseRight: "收起属性面板 ]",
    expandRight: "展开属性面板 ]",
  },
  en: {
    search: "Search",
    home: "Home",
    menu: "Menu",
    shortcuts: "Shortcuts ?",
    collapseLeft: "Collapse sidebar [",
    expandLeft: "Expand sidebar [",
    collapseRight: "Collapse properties ]",
    expandRight: "Expand properties ]",
  },
} as const;

/** 对齐 FF SidebarMenuButton 的字重动画标签 */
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
          active
            ? "text-[var(--ff-fg)]"
            : "text-[var(--ff-muted)] group-hover/nav:text-[var(--ff-fg)]"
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

/** 对齐 FF NavGroup：caption 标题 + hairline + h-8 行 */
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
  const pillRef = useRef<HTMLDivElement>(null);

  const handleOver = (e: React.PointerEvent<HTMLElement>) => {
    const list = listRef.current;
    const pill = pillRef.current;
    if (!list || !pill) return;
    const lRect = list.getBoundingClientRect();
    const iRect = e.currentTarget.getBoundingClientRect();
    pill.style.width = `${iRect.width}px`;
    pill.style.height = `${iRect.height}px`;
    pill.style.transform = `translate3d(${iRect.left - lRect.left}px, ${iRect.top - lRect.top}px, 0)`;
    pill.style.opacity = "1";
  };

  const handleLeave = () => {
    if (pillRef.current) {
      pillRef.current.style.opacity = "0";
    }
  };

  return (
    <div className={`flex flex-col p-2 ${group.label ? "pt-4" : ""}`}>
      {group.label && (
        <>
          <div className="mb-1 flex h-8 items-center gap-2 px-2 select-none">
            <span
              className="text-site-caption text-[var(--ff-fg)]"
              style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
            >
              {group.label}
            </span>
            <span className="text-site-caption ml-auto flex h-5 min-w-5 items-center justify-center px-1 tabular-nums text-[var(--ff-muted)]">
              {group.items.length}
            </span>
          </div>
          <div aria-hidden className="mb-1 ml-2 mr-3 h-px shrink-0 bg-[var(--ff-hairline)]" />
        </>
      )}
      <ul
        ref={listRef}
        onPointerLeave={handleLeave}
        className="relative flex flex-col gap-0.5 select-none"
      >
        <div
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-0 rounded-[min(var(--ff-radius),8px)] bg-[var(--ff-hover)] opacity-0 transition-[transform,width,height,opacity] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)]"
        />
        {group.items.map((item) => {
          const active = pathname === item.url;
          return (
            <li key={item.url} className="relative z-10">
              <Link
                to={item.url as never}
                activeOptions={{ exact: true }}
                onClick={onNavigate}
                onPointerOver={handleOver}
                aria-current={active ? "page" : undefined}
                title={item.title}
                className="group/nav relative flex h-8 w-full items-center gap-2 rounded-[min(var(--ff-radius),8px)] pl-2 outline-none focus-visible:ring-1 focus-visible:ring-primary"
              >
                <FluidLabel text={item.title} active={active} />
              </Link>
            </li>
          );
        })}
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
  const isMac = useIsMac();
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
    <div className="relative flex min-h-dvh w-full bg-[var(--ff-bg)] text-[var(--ff-fg)]">
      {/* Desktop reopen left rail button when collapsed */}
      <button
        type="button"
        onClick={() => setLeftRailOpen(true)}
        title={t.expandLeft}
        aria-label={t.expandLeft}
        tabIndex={leftRailOpen ? -1 : 0}
        className={`ff-btn ff-btn-tint fixed top-4 left-4 z-40 hidden size-8 p-0 bg-[var(--ff-bg)]/70 backdrop-blur-md transition-[opacity,transform] duration-200 xl:inline-flex ${
          leftRailOpen
            ? "pointer-events-none -translate-x-2 opacity-0"
            : "translate-x-0 opacity-100"
        }`}
      >
        <span aria-hidden="true" className="ff-btn-bg" />
        <PanelLeft className="size-4" />
      </button>

      {/* Desktop reopen right rail button when collapsed */}
      <button
        type="button"
        onClick={() => setRightRailOpen(true)}
        title={t.expandRight}
        aria-label={t.expandRight}
        tabIndex={rightRailOpen ? -1 : 0}
        className={`ff-btn ff-btn-tint fixed top-4 right-4 z-40 hidden size-8 p-0 bg-[var(--ff-bg)]/70 backdrop-blur-md transition-[opacity,transform] duration-200 xl:inline-flex ${
          rightRailOpen
            ? "pointer-events-none translate-x-2 opacity-0"
            : "translate-x-0 opacity-100"
        }`}
      >
        <span aria-hidden="true" className="ff-btn-bg" />
        <PanelRight className="size-4" />
      </button>

      {/* 左栏：对齐 FF 16rem + ml-2，xl 断点 */}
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
          viewportClassName="scroll-fade py-2 [&>div]:!block [&>div]:!min-w-0"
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
                <button
                  type="button"
                  onClick={() => setLeftRailOpen(false)}
                  title={t.collapseLeft}
                  aria-label={t.collapseLeft}
                  tabIndex={leftRailOpen ? 0 : -1}
                  className="inline-flex size-7 items-center justify-center rounded-[min(var(--ff-radius),8px)] text-[var(--ff-muted)] transition-colors hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
                >
                  <PanelLeft className="size-3.5" />
                </button>
              </div>

              {/* Search 行 — 对齐 FF SidebarMenuButton + ⌘K */}
              <div className="p-2">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  tabIndex={leftRailOpen ? 0 : -1}
                  className="group flex h-8 w-full cursor-pointer items-center gap-2 rounded-[min(var(--ff-radius),8px)] pl-2 text-[var(--ff-muted)] outline-none transition-colors hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)] focus-visible:ring-1 focus-visible:ring-primary"
                >
                  <Search className="size-3.5 shrink-0" />
                  <span className="text-site-body truncate">{t.search}</span>
                  <kbd className="ff-kbd ml-auto mr-1 shrink-0 [@media(hover:none)]:hidden">
                    {formatModKey(isMac, "K")}
                  </kbd>
                </button>
              </div>

              {groups.map((group, idx) => (
                <ProximityNavGroup
                  key={`${group.label}-${idx}`}
                  group={group}
                  pathname={pathname}
                />
              ))}
            </div>

            <div className="mt-8 flex items-center justify-between px-4 pb-3 text-site-caption text-[var(--ff-muted)]">
              <Link
                to="/$lang"
                params={{ lang: locale }}
                activeOptions={{ exact: true }}
                tabIndex={leftRailOpen ? 0 : -1}
                className="transition-colors hover:text-[var(--ff-fg)]"
              >
                ← {t.home}
              </Link>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShortcutsOpen(true)}
                  title={t.shortcuts}
                  aria-label={t.shortcuts}
                  tabIndex={leftRailOpen ? 0 : -1}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] px-1.5 py-0.5 transition-colors hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
                >
                  <Keyboard className="size-3" />
                  <span>?</span>
                </button>
                <a
                  href="/llms.txt"
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={leftRailOpen ? 0 : -1}
                  className="font-mono transition-colors hover:text-[var(--ff-fg)]"
                >
                  llms.txt ↗
                </a>
              </div>
            </div>
          </div>
        </ScrollArea>
      </aside>

      {/* 中栏 */}
      <main className="relative flex min-h-dvh min-w-0 flex-1 flex-col bg-[var(--ff-bg)]">
        {/* 移动顶栏触发 — 对齐 FF fixed SidebarTrigger（仅 <1280） */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label={t.menu}
          className="ff-btn ff-btn-tint fixed top-4 left-4 z-40 hidden size-8 p-0 bg-[var(--ff-bg)]/70 backdrop-blur-md max-xl:inline-flex"
        >
          <span aria-hidden="true" className="ff-btn-bg" />
          <Menu className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label={t.search}
          className="ff-btn ff-btn-tint fixed top-4 right-4 z-40 hidden size-8 p-0 bg-[var(--ff-bg)]/70 backdrop-blur-md max-xl:inline-flex"
        >
          <span aria-hidden="true" className="ff-btn-bg" />
          <Search className="size-4" />
        </button>

        {children}
      </main>

      {/* 右栏：对齐 FF 264px */}
      <aside
        aria-label="Live settings"
        aria-hidden={!rightRailOpen}
        className={`ff-rail sticky top-4 mt-4 hidden max-h-[calc(100svh-2rem)] shrink-0 self-start flex-col xl:flex ${
          rightRailOpen
            ? "mr-3 w-[264px] translate-x-0 opacity-100"
            : "pointer-events-none mr-0 w-0 translate-x-3 overflow-hidden opacity-0"
        }`}
      >
        <ScrollArea
          className="h-full max-h-[calc(100svh-2rem-48px)]"
          viewportClassName="scroll-fade [&>div]:!block [&>div]:!min-w-0"
        >
          <div className="flex w-[264px] flex-col">
            <SettingsPanel
              locale={locale}
              headerAction={
                <button
                  type="button"
                  onClick={() => setRightRailOpen(false)}
                  title={t.collapseRight}
                  aria-label={t.collapseRight}
                  tabIndex={rightRailOpen ? 0 : -1}
                  className="inline-flex size-7 items-center justify-center rounded-[min(var(--ff-radius),8px)] text-[var(--ff-muted)] transition-colors hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
                >
                  <PanelRight className="size-3.5" />
                </button>
              }
            />
          </div>
        </ScrollArea>
      </aside>

      {/* 移动抽屉：设置在上、导航其次 — 对齐 FF mobile sheet */}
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
            className={`ff-drawer relative z-10 m-0 flex h-full w-[18rem] max-w-[88vw] flex-col overflow-hidden border-0 bg-[var(--ff-bg)] p-0 text-[var(--ff-fg)] shadow-2xl ${mobilePresence.stateClass}`}
          >
            <div className="flex shrink-0 items-center justify-between px-4 pt-4 pb-2">
              <span
                className="text-site-title leading-none text-[var(--ff-fg)]"
                style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
              >
                {locale === "zh" ? "自定义主题" : "Make them yours"}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex size-7 items-center justify-center rounded-[min(var(--ff-radius),8px)] text-[var(--ff-muted)] hover:bg-[var(--ff-hover)]"
              >
                <X className="size-4" />
              </button>
            </div>

            <ScrollArea
              className="min-h-0 flex-1"
              viewportClassName="scroll-fade pb-4 [&>div]:!block [&>div]:!min-w-0"
            >
              <div className="flex flex-col">
                <div className="px-4 pb-4">
                  <SettingsPanel locale={locale} />
                </div>
                <div aria-hidden className="mx-4 mb-2 h-px shrink-0 bg-[var(--ff-hairline)]" />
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
  );
}
