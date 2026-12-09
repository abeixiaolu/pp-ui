import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUp, Keyboard, Menu, PanelLeft, PanelRight, Search, X } from "lucide-react";
import { SettingsPanel } from "@/components/settings-panel";
import { useDocsSettings } from "@/lib/docs-settings";
import type { DocLocale, NavGroup } from "@/lib/docs-source";
import { formatModKey, useIsMac } from "@/lib/platform";
import { useAnimatedPresence } from "@/lib/use-animated-presence";
import type { TocItem } from "@/mdx/types";

export interface FluidDocsShellProps {
  locale: DocLocale;
  groups: NavGroup[];
  toc?: TocItem[];
  children: ReactNode;
}

const LABELS = {
  zh: {
    search: "搜索或指令...",
    onThisPage: "本页目录",
    home: "首页",
    menu: "菜单",
    shortcuts: "快捷键 ?",
    backToTop: "返回顶部",
    collapseLeft: "收起导航 [",
    expandLeft: "展开导航 [",
    collapseRight: "收起设置 ]",
    expandRight: "展开设置 ]",
  },
  en: {
    search: "Search or command...",
    onThisPage: "On this page",
    home: "Home",
    menu: "Menu",
    shortcuts: "Shortcuts ?",
    backToTop: "Back to top",
    collapseLeft: "Collapse sidebar [",
    expandLeft: "Expand sidebar [",
    collapseRight: "Collapse panel ]",
    expandRight: "Expand panel ]",
  },
} as const;

/** Dual-layer zero-layout-shift variable-font label (Fluid Functionalism technique) */
function FluidLabel({ text, active }: { text: string; active?: boolean }) {
  return (
    <span className="inline-grid min-w-0 text-left text-[13px] leading-[20px]">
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
    <div className="flex flex-col">
      {group.label && (
        <>
          <div className="flex h-8 items-center justify-between pl-2 pr-1 select-none">
            <span
              className="text-[12px] leading-[18px] text-[var(--ff-fg)]"
              style={{ fontVariationSettings: "'wght' 500, 'opsz' 14" }}
            >
              {group.label}
            </span>
            <span className="pp-tabular-nums flex h-5 min-w-5 items-center justify-center px-1 text-[12px] text-[var(--ff-subtle)]">
              {group.items.length}
            </span>
          </div>
          <div
            aria-hidden="true"
            className="mb-1 ml-2 mr-1.5 h-px shrink-0 bg-[var(--ff-hairline)]"
          />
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
          className="pointer-events-none absolute top-0 left-0 z-0 rounded-[var(--ff-radius)] bg-[var(--ff-hover)] opacity-0 transition-[transform,width,height,opacity] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)]"
        />
        {group.items.map((item) => {
          const active = pathname === item.url;
          return (
            <li key={item.url} className="relative z-10">
              <Link
                to={item.url as never}
                onClick={onNavigate}
                onPointerOver={handleOver}
                aria-current={active ? "page" : undefined}
                title={item.title}
                className={`group/nav flex h-8 w-full items-center justify-between gap-2 rounded-[var(--ff-radius)] px-2 outline-none focus-visible:ring-1 focus-visible:ring-primary ${
                  active ? "bg-[var(--ff-active)]" : ""
                }`}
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

function RightTocPanel({
  label,
  backToTopLabel,
  toc,
  onNavigate,
}: {
  label: string;
  backToTopLabel: string;
  toc: TocItem[];
  onNavigate?: () => void;
}) {
  const [headings, setHeadings] = useState<TocItem[]>(toc);
  const [activeId, setActiveId] = useState<string>(toc[0]?.id ?? "");
  const [showBackToTop, setShowBackToTop] = useState(false);

  const listRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    let observer: IntersectionObserver | null = null;
    let headingEls: Element[] = [];

    const onScroll = () => {
      setShowBackToTop(window.scrollY > 360);
      if (headingEls.length === 0) return;

      // Ensure last heading activates cleanly when scrolled to bottom of page
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        const last = headingEls[headingEls.length - 1];
        if (last?.id) setActiveId(last.id);
        return;
      }

      if (window.scrollY < 48 && headingEls[0]?.id) {
        setActiveId(headingEls[0].id);
      }
    };

    const rafId = window.requestAnimationFrame(() => {
      const article = document.querySelector("[data-fluid-doc-article]");
      if (!article) return;

      headingEls = Array.from(article.querySelectorAll("h2[id], h3[id]"));
      if (toc.length === 0 && headingEls.length > 0) {
        const parsed: TocItem[] = headingEls.map((el) => ({
          id: el.id,
          text: el.textContent?.replace(/#$/, "").trim() ?? "",
          level: el.tagName === "H3" ? 3 : 2,
        }));
        setHeadings(parsed);
        setActiveId(parsed[0]?.id ?? "");
      }

      if (headingEls.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .toSorted((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible[0]?.target.id) {
            setActiveId(visible[0].target.id);
          }
        },
        { rootMargin: "-48px 0px -68% 0px", threshold: 0 }
      );

      headingEls.forEach((el) => observer?.observe(el));
      onScroll();
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, [toc]);

  // Spatial continuity: glide vertical active bar to active TOC link
  useLayoutEffect(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    const activeEl = activeId ? linkRefs.current[activeId] : null;
    if (!list || !indicator) return;
    if (!activeEl) {
      indicator.style.opacity = "0";
      return;
    }
    const lRect = list.getBoundingClientRect();
    const aRect = activeEl.getBoundingClientRect();
    const barHeight = Math.max(14, aRect.height - 10);
    const barTop = aRect.top - lRect.top + (aRect.height - barHeight) / 2;
    indicator.style.height = `${barHeight}px`;
    indicator.style.transform = `translate3d(0, ${barTop}px, 0)`;
    indicator.style.opacity = "1";
  }, [activeId]);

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

  if (headings.length === 0) {
    return null;
  }

  return (
    <nav aria-label={label} className="flex flex-col pt-5">
      <div className="flex h-8 items-center justify-between pl-2 pr-1 select-none">
        <span
          className="text-[12px] leading-[18px] text-[var(--ff-fg)]"
          style={{ fontVariationSettings: "'wght' 500, 'opsz' 14" }}
        >
          {label}
        </span>
        <span className="pp-tabular-nums flex h-5 min-w-5 items-center justify-center px-1 text-[12px] text-[var(--ff-subtle)]">
          {headings.length}
        </span>
      </div>
      <div aria-hidden="true" className="mb-1 ml-2 mr-1 h-px shrink-0 bg-[var(--ff-hairline)]" />
      <ul
        ref={listRef}
        onPointerLeave={handleLeave}
        className="relative flex flex-col gap-0.5 pl-1 select-none"
      >
        <div
          ref={indicatorRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1 z-20 w-[2px] rounded-full bg-primary opacity-0 transition-[transform,height,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
        <div
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-0 rounded-[var(--ff-radius)] bg-[var(--ff-hover)] opacity-0 transition-[transform,width,height,opacity] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)]"
        />
        {headings.map((h) => {
          const isActive = activeId === h.id;
          return (
            <li key={h.id} className="relative z-10">
              <a
                ref={(el) => {
                  linkRefs.current[h.id] = el;
                }}
                href={`#${h.id}`}
                onClick={() => {
                  setActiveId(h.id);
                  onNavigate?.();
                }}
                onPointerOver={handleOver}
                aria-current={isActive ? "location" : undefined}
                className={`flex h-7 items-center truncate rounded-[var(--ff-radius)] pr-2 text-[12.5px] leading-[18px] outline-none transition-[color,font-variation-settings] duration-75 focus-visible:ring-1 focus-visible:ring-primary ${
                  h.level === 3 ? "pl-5" : "pl-2.5"
                } ${
                  isActive
                    ? "text-[var(--ff-fg)]"
                    : "text-[var(--ff-subtle)] hover:text-[var(--ff-fg)]"
                }`}
                style={{
                  fontVariationSettings: isActive
                    ? "'wght' 550, 'opsz' 16"
                    : "'wght' 400, 'opsz' 14",
                }}
              >
                <span className="truncate">{h.text}</span>
              </a>
            </li>
          );
        })}
      </ul>

      {/* Progressive disclosure: Back to top appears only after scrolling down */}
      <div className="ff-collapse mt-2" data-open={showBackToTop ? "true" : "false"}>
        <div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="ff-btn ff-btn-ghost h-7 w-full justify-start px-2 text-[11.5px] text-[var(--ff-subtle)]"
          >
            <span aria-hidden="true" className="ff-btn-bg" />
            <ArrowUp className="size-3" />
            <span>{backToTopLabel}</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

export function FluidDocsShell({ locale, groups, toc = [], children }: FluidDocsShellProps) {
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

  // Rail toggle shortcuts: "[" toggles left sidebar, "]" toggles right settings panel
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

  // Mobile drawer Escape key & body scroll lock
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
    <div className="flex min-h-dvh w-full bg-[var(--ff-bg)] text-[var(--ff-fg)]">
      {/* Desktop reopen left rail button when collapsed */}
      <button
        type="button"
        onClick={() => setLeftRailOpen(true)}
        title={t.expandLeft}
        aria-label={t.expandLeft}
        tabIndex={leftRailOpen ? -1 : 0}
        className={`ff-btn ff-btn-ghost fixed top-4 left-4 z-40 hidden size-8 p-0 transition-[opacity,transform] duration-200 lg:inline-flex ${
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
        className={`ff-btn ff-btn-ghost fixed top-4 right-4 z-40 hidden size-8 p-0 transition-[opacity,transform] duration-200 xl:inline-flex ${
          rightRailOpen
            ? "pointer-events-none translate-x-2 opacity-0"
            : "translate-x-0 opacity-100"
        }`}
      >
        <span aria-hidden="true" className="ff-btn-bg" />
        <PanelRight className="size-4" />
      </button>

      {/* ====================================================================
          LEFT BORDERLESS SIDEBAR — Smooth spatial collapse/expand
         ==================================================================== */}
      <aside
        aria-label="Documentation navigation"
        aria-hidden={!leftRailOpen}
        className={`ff-rail sticky top-4 hidden max-h-[calc(100dvh-2rem)] shrink-0 self-start flex-col justify-between lg:flex ${
          leftRailOpen
            ? "ml-2 w-[236px] translate-x-0 overflow-y-auto px-2 py-2 opacity-100"
            : "pointer-events-none ml-0 w-0 -translate-x-3 overflow-hidden px-0 py-2 opacity-0"
        }`}
      >
        <div className="flex w-[220px] flex-col gap-3">
          {/* Brand Header */}
          <div className="flex h-8 items-center justify-between px-2">
            <Link
              to="/$lang"
              params={{ lang: locale }}
              tabIndex={leftRailOpen ? 0 : -1}
              className="group inline-flex items-center gap-2 outline-none focus-visible:ring-1 focus-visible:ring-primary"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-4 items-center justify-center rounded-[4px] font-mono text-[9.5px] font-bold text-white"
                style={{ backgroundColor: "var(--pp-primary)" }}
              >
                P
              </span>
              <span
                className="text-[13px] tracking-[-0.01em] text-[var(--ff-fg)]"
                style={{ fontVariationSettings: "'wght' 600, 'opsz' 16" }}
              >
                Palm UI
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setLeftRailOpen(false)}
              title={t.collapseLeft}
              aria-label={t.collapseLeft}
              tabIndex={leftRailOpen ? 0 : -1}
              className="ff-btn ff-btn-ghost size-6 p-0"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <PanelLeft className="size-3.5" />
            </button>
          </div>

          {/* Borderless Command / Search Trigger (⌘K) */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            tabIndex={leftRailOpen ? 0 : -1}
            className="group flex h-8 w-full cursor-pointer items-center justify-between rounded-[var(--ff-radius)] px-2 text-[13px] text-[var(--ff-subtle)] outline-none transition-colors duration-75 hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)] focus-visible:ring-1 focus-visible:ring-primary"
          >
            <span className="inline-flex min-w-0 items-center gap-2 truncate">
              <Search className="size-3.5 shrink-0 stroke-[1.5] transition-[stroke-width] duration-75 group-hover:stroke-[2]" />
              <span className="truncate">{t.search}</span>
            </span>
            <kbd className="inline-flex h-[18px] shrink-0 items-center rounded-[4px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-1 font-mono text-[10px] text-[var(--ff-subtle)]">
              {formatModKey(isMac, "K")}
            </kbd>
          </button>

          {/* Nav Groups with hairline headers + tabular counts */}
          <div className="flex flex-col gap-3">
            {groups.map((group, idx) => (
              <ProximityNavGroup key={`${group.label}-${idx}`} group={group} pathname={pathname} />
            ))}
          </div>
        </div>

        {/* Quiet Left Footer with ? Shortcuts trigger */}
        <div className="mt-8 flex w-[220px] items-center justify-between px-2 pt-3 text-[11.5px] text-[var(--ff-subtle)]">
          <Link
            to="/$lang"
            params={{ lang: locale }}
            tabIndex={leftRailOpen ? 0 : -1}
            className="transition-colors duration-75 hover:text-[var(--ff-fg)]"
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
              className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] px-1 py-0.5 font-mono text-[11px] text-[var(--ff-subtle)] transition-colors duration-75 hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
            >
              <Keyboard className="size-3" />
              <span>?</span>
            </button>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              tabIndex={leftRailOpen ? 0 : -1}
              className="font-mono transition-colors duration-75 hover:text-[var(--ff-fg)]"
            >
              llms.txt ↗
            </a>
          </div>
        </div>
      </aside>

      {/* ====================================================================
          CENTER DOCUMENT COLUMN — Seamless on pure canvas
         ==================================================================== */}
      <main className="relative flex min-h-dvh min-w-0 flex-1 flex-col">
        {/* Mobile Header (< lg) */}
        <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-[var(--ff-hairline)] bg-[var(--ff-bg)]/85 px-4 backdrop-blur-md lg:hidden">
          <Link to="/$lang" params={{ lang: locale }} className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex size-4 items-center justify-center rounded-[4px] font-mono text-[9.5px] font-bold text-white"
              style={{ backgroundColor: "var(--pp-primary)" }}
            >
              P
            </span>
            <span
              className="text-[13px] text-[var(--ff-fg)]"
              style={{ fontVariationSettings: "'wght' 600, 'opsz' 16" }}
            >
              Palm UI
            </span>
          </Link>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.search}
              className="ff-btn ff-btn-ghost size-8 p-0"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <Search className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t.menu}
              className="ff-btn ff-btn-ghost size-8 p-0"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <Menu className="size-4" />
            </button>
          </div>
        </header>

        {/* Document Content */}
        {children}
      </main>

      {/* ====================================================================
          RIGHT FLOATING PANEL — Smooth spatial collapse/expand
         ==================================================================== */}
      <aside
        aria-label="Live settings and page outline"
        aria-hidden={!rightRailOpen}
        className={`ff-rail sticky top-4 hidden max-h-[calc(100dvh-2rem)] shrink-0 self-start flex-col xl:flex ${
          rightRailOpen
            ? "mr-4 w-[256px] translate-x-0 overflow-y-auto px-1 py-2 opacity-100"
            : "pointer-events-none mr-0 w-0 translate-x-3 overflow-hidden px-0 py-2 opacity-0"
        }`}
      >
        <div className="flex w-[248px] flex-col">
          <SettingsPanel
            locale={locale}
            headerAction={
              <button
                type="button"
                onClick={() => setRightRailOpen(false)}
                title={t.collapseRight}
                aria-label={t.collapseRight}
                tabIndex={rightRailOpen ? 0 : -1}
                className="ff-btn ff-btn-ghost size-6 p-0"
              >
                <span aria-hidden="true" className="ff-btn-bg" />
                <PanelRight className="size-3.5" />
              </button>
            }
          />
          <RightTocPanel
            key={pathname}
            label={t.onThisPage}
            backToTopLabel={t.backToTop}
            toc={toc}
          />
        </div>
      </aside>

      {/* ====================================================================
          MOBILE NAVIGATION, SETTINGS & TOC DRAWER (Smooth Slide-In)
         ==================================================================== */}
      {mobilePresence.mounted && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className={`ff-backdrop fixed inset-0 bg-black/40 backdrop-blur-[1px] ${mobilePresence.stateClass}`}
          />
          <dialog
            open
            aria-modal="true"
            aria-label={t.menu}
            className={`ff-drawer relative z-10 m-0 flex h-full w-[292px] max-w-[85vw] flex-col gap-5 overflow-y-auto border-0 bg-[var(--ff-bg)] p-4 text-[var(--ff-fg)] shadow-xl ${mobilePresence.stateClass}`}
          >
            <div className="flex items-center justify-between px-1">
              <Link
                to="/$lang"
                params={{ lang: locale }}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex size-4 items-center justify-center rounded-[4px] font-mono text-[9.5px] font-bold text-white"
                  style={{ backgroundColor: "var(--pp-primary)" }}
                >
                  P
                </span>
                <span className="text-[13px] font-semibold">Palm UI</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="ff-btn ff-btn-ghost size-7 p-0"
              >
                <span aria-hidden="true" className="ff-btn-bg" />
                <X className="size-4" />
              </button>
            </div>

            <SettingsPanel locale={locale} />

            <div className="flex flex-col gap-4">
              {groups.map((group, idx) => (
                <ProximityNavGroup
                  key={`m-${group.label}-${idx}`}
                  group={group}
                  pathname={pathname}
                  onNavigate={() => setMobileOpen(false)}
                />
              ))}
            </div>

            {toc.length > 0 && (
              <div className="border-t border-[var(--ff-hairline)] pt-2">
                <RightTocPanel
                  key={`m-toc-${pathname}`}
                  label={t.onThisPage}
                  backToTopLabel={t.backToTop}
                  toc={toc}
                  onNavigate={() => setMobileOpen(false)}
                />
              </div>
            )}
          </dialog>
        </div>
      )}
    </div>
  );
}
