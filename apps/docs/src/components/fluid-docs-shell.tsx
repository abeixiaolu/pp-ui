"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";

export interface NavItem {
  title: string;
  url: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export interface FluidDocsShellProps {
  locale: "zh" | "en";
  groups: NavGroup[];
  children: ReactNode;
}

interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

const LABELS = {
  zh: {
    search: "搜索文档",
    onThisPage: "本页目录",
    appearance: "外观",
    light: "浅色",
    dark: "深色",
    language: "语言",
    home: "返回首页",
    menu: "菜单",
  },
  en: {
    search: "Search",
    onThisPage: "On this page",
    appearance: "Appearance",
    light: "Light",
    dark: "Dark",
    language: "Language",
    home: "Home",
    menu: "Menu",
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
    <div className="flex flex-col gap-0.5">
      {group.label && (
        <div className="px-2 py-1 text-[11px] leading-[14px] text-[var(--ff-subtle)] select-none">
          {group.label}
        </div>
      )}
      <ul
        ref={listRef}
        onPointerLeave={handleLeave}
        className="relative flex flex-col gap-0.5 select-none"
      >
        <div
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-0 rounded-[1px] bg-[var(--ff-hover)] opacity-0 transition-[transform,width,height,opacity] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)]"
        />
        {group.items.map((item) => {
          const active = pathname === item.url;
          return (
            <li key={item.url} className="relative z-10">
              <Link
                href={item.url}
                onClick={onNavigate}
                onPointerOver={handleOver}
                aria-current={active ? "page" : undefined}
                className={`group/nav flex h-8 w-full items-center justify-between gap-2 rounded-[1px] px-2 outline-none focus-visible:ring-1 focus-visible:ring-primary ${
                  active ? "bg-[var(--ff-active)]" : ""
                }`}
              >
                <FluidLabel text={item.title} active={active} />
                {active && <span className="size-1.5 shrink-0 rounded-full bg-primary" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function RightTocPanel({ label }: { label: string }) {
  const [headings, setHeadings] = useState<TocHeading[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const listRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let observer: IntersectionObserver | null = null;
    const rafId = window.requestAnimationFrame(() => {
      const article = document.querySelector("[data-fluid-doc-article]");
      if (!article) {
        setHeadings([]);
        return;
      }

      const els = Array.from(article.querySelectorAll("h2[id], h3[id]"));
      const parsed: TocHeading[] = els.map((el) => ({
        id: el.id,
        text: el.textContent?.trim() ?? "",
        level: el.tagName === "H3" ? 3 : 2,
      }));
      setHeadings(parsed);
      setActiveId(parsed[0]?.id ?? "");

      if (els.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .toSorted((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible[0]?.target.id) {
            setActiveId(visible[0].target.id);
          }
        },
        { rootMargin: "-48px 0px -70% 0px", threshold: 0 }
      );

      els.forEach((el) => observer?.observe(el));
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, []);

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
    return <div />;
  }

  return (
    <nav aria-label={label} className="flex flex-col gap-1">
      <div className="px-2 py-1 text-[11px] leading-[14px] text-[var(--ff-subtle)] select-none">
        {label}
      </div>
      <ul
        ref={listRef}
        onPointerLeave={handleLeave}
        className="relative flex flex-col gap-0.5 select-none"
      >
        <div
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-0 rounded-[1px] bg-[var(--ff-hover)] opacity-0 transition-[transform,width,height,opacity] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)]"
        />
        {headings.map((h) => {
          const isActive = activeId === h.id;
          return (
            <li key={h.id} className="relative z-10">
              <a
                href={`#${h.id}`}
                onPointerOver={handleOver}
                className={`flex h-7 items-center truncate rounded-[1px] pr-2 text-[12px] leading-[18px] transition-[color,font-variation-settings] duration-75 ${
                  h.level === 3 ? "pl-4" : "pl-2"
                } ${
                  isActive
                    ? "text-[var(--ff-fg)]"
                    : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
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
    </nav>
  );
}

function AppearanceToggle({ locale, label }: { locale: "zh" | "en"; label: string }) {
  const [mode, setMode] = useState<"light" | "dark">("light");
  const t = LABELS[locale];

  useEffect(() => {
    const sync = () => {
      const root = document.documentElement;
      const isDark =
        root.classList.contains("dark") ||
        (!root.classList.contains("light") &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      setMode(isDark ? "dark" : "light");
    };
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const applyMode = useCallback((next: "light" | "dark") => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(next);
    root.style.colorScheme = next;
    try {
      window.localStorage.setItem("theme", next);
    } catch {
      // storage unavailable
    }
    setMode(next);
  }, []);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-[11px] leading-[14px] text-[var(--ff-subtle)] select-none">{label}</div>
      <div className="grid grid-cols-2 gap-0.5 rounded-[1px] bg-[var(--ff-hover)] p-0.5">
        <button
          type="button"
          onClick={() => applyMode("light")}
          aria-pressed={mode === "light"}
          className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-[1px] text-[12px] transition-colors duration-75 ${
            mode === "light"
              ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
              : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
          }`}
        >
          <Sun className="size-3.5 stroke-[1.6]" />
          <span>{t.light}</span>
        </button>
        <button
          type="button"
          onClick={() => applyMode("dark")}
          aria-pressed={mode === "dark"}
          className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-[1px] text-[12px] transition-colors duration-75 ${
            mode === "dark"
              ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
              : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
          }`}
        >
          <Moon className="size-3.5 stroke-[1.6]" />
          <span>{t.dark}</span>
        </button>
      </div>
    </div>
  );
}

export function FluidDocsShell({ locale, groups, children }: FluidDocsShellProps) {
  const pathname = usePathname() ?? `/${locale}/docs`;
  const { setOpenSearch } = useSearchContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = LABELS[locale];

  const switchLangPath = (targetLang: "zh" | "en") => {
    if (pathname.startsWith("/zh")) {
      return pathname.replace(/^\/zh/, `/${targetLang}`);
    }
    if (pathname.startsWith("/en")) {
      return pathname.replace(/^\/en/, `/${targetLang}`);
    }
    return `/${targetLang}/docs`;
  };

  return (
    <div className="flex min-h-dvh w-full bg-[var(--ff-tray)] text-[var(--ff-fg)]">
      {/* ====================================================================
          LEFT BORDERLESS SIDEBAR (Floating on outer tray)
         ==================================================================== */}
      <aside
        aria-label="Documentation navigation"
        className="sticky top-0 hidden h-dvh w-[232px] shrink-0 flex-col justify-between overflow-y-auto px-3 py-3 lg:flex"
      >
        <div className="flex flex-col gap-5">
          {/* Brand Home Link */}
          <div className="flex items-center justify-between px-2 pt-1">
            <Link
              href={`/${locale}`}
              className="group inline-flex items-center gap-2 outline-none focus-visible:ring-1 focus-visible:ring-primary"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-4 items-center justify-center rounded-[1px] font-mono text-[9.5px] font-bold text-white"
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
            <span className="font-mono text-[10px] text-[var(--ff-subtle)]">v0.1</span>
          </div>

          {/* Native-feeling borderless Search row */}
          <div className="-mt-2">
            <button
              type="button"
              onClick={() => setOpenSearch(true)}
              className="group flex h-8 w-full cursor-pointer items-center justify-between rounded-[1px] px-2 text-[13px] text-[var(--ff-muted)] transition-colors duration-75 hover:bg-[var(--ff-hover)] hover:text-[var(--ff-fg)]"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="size-3.5 stroke-[1.5] transition-[stroke-width] duration-75 group-hover:stroke-[2]" />
                <span>{t.search}</span>
              </span>
              <kbd className="inline-flex h-[18px] items-center rounded-[1px] bg-[var(--ff-hover)] px-1 font-mono text-[10px] text-[var(--ff-subtle)]">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Nav Groups */}
          <div className="flex flex-col gap-5">
            {groups.map((group, idx) => (
              <ProximityNavGroup key={`${group.label}-${idx}`} group={group} pathname={pathname} />
            ))}
          </div>
        </div>

        {/* Quiet Left Footer */}
        <div className="mt-6 flex items-center justify-between px-2 pt-3 text-[11px] text-[var(--ff-subtle)]">
          <Link
            href={`/${locale}`}
            className="transition-colors duration-75 hover:text-[var(--ff-fg)]"
          >
            ← {t.home}
          </Link>
          <a
            href="/llms.txt"
            target="_blank"
            rel="noreferrer"
            className="font-mono transition-colors duration-75 hover:text-[var(--ff-fg)]"
          >
            llms.txt ↗
          </a>
        </div>
      </aside>

      {/* ====================================================================
          CENTER INSET FLOATING DOCUMENT SHEET (surface-2)
         ==================================================================== */}
      <main className="relative flex min-h-dvh min-w-0 flex-1 flex-col bg-[var(--ff-surface-2)] lg:my-2 lg:min-h-[calc(100dvh-16px)] lg:rounded-[1px] lg:shadow-[var(--ff-shadow-surface-2)]">
        {/* Mobile Header (< lg) */}
        <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-2)]/92 px-4 backdrop-blur-md lg:hidden">
          <Link href={`/${locale}`} className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex size-4 items-center justify-center rounded-[1px] font-mono text-[9.5px] font-bold text-white"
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
              onClick={() => setOpenSearch(true)}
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
          RIGHT FLOATING PANEL — TOC + LIVE APPEARANCE / ACCENT / LANGUAGE
         ==================================================================== */}
      <aside
        aria-label="Page outline and theme controls"
        className="sticky top-0 hidden h-dvh w-[232px] shrink-0 flex-col justify-between overflow-y-auto px-3 py-4 xl:flex"
      >
        <RightTocPanel key={pathname} label={t.onThisPage} />

        <div className="mt-6 flex flex-col gap-4 px-1 pt-2">
          <AppearanceToggle locale={locale} label={t.appearance} />

          {/* Language Switcher */}
          <div className="flex flex-col gap-1.5">
            <div className="text-[11px] leading-[14px] text-[var(--ff-subtle)] select-none">
              {t.language}
            </div>
            <div className="grid grid-cols-2 gap-0.5 rounded-[1px] bg-[var(--ff-hover)] p-0.5">
              <Link
                href={switchLangPath("zh")}
                className={`inline-flex h-7 items-center justify-center rounded-[1px] text-[12px] transition-colors duration-75 ${
                  locale === "zh"
                    ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
                    : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                }`}
              >
                中文
              </Link>
              <Link
                href={switchLangPath("en")}
                className={`inline-flex h-7 items-center justify-center rounded-[1px] text-[12px] transition-colors duration-75 ${
                  locale === "en"
                    ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
                    : "text-[var(--ff-muted)] hover:text-[var(--ff-fg)]"
                }`}
              >
                English
              </Link>
            </div>
          </div>

          <ThemeSwitcher locale={locale} />
        </div>
      </aside>

      {/* ====================================================================
          MOBILE NAVIGATION DRAWER
         ==================================================================== */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
          />
          <div className="relative z-10 flex h-full w-[268px] max-w-[82vw] flex-col justify-between overflow-y-auto bg-[var(--ff-tray)] p-4 shadow-xl">
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between px-1">
                <Link
                  href={`/${locale}`}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex size-4 items-center justify-center rounded-[1px] font-mono text-[9.5px] font-bold text-white"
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

              <div className="flex flex-col gap-5">
                {groups.map((group, idx) => (
                  <ProximityNavGroup
                    key={`m-${group.label}-${idx}`}
                    group={group}
                    pathname={pathname}
                    onNavigate={() => setMobileOpen(false)}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 border-t border-[var(--ff-hairline)] pt-4">
              <AppearanceToggle locale={locale} label={t.appearance} />
              <ThemeSwitcher locale={locale} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
