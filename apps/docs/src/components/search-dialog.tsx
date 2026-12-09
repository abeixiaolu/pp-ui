import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import {
  ScrollArea,
  THEME_PRESETS,
  THEME_PRESET_ORDER,
  resolveThemeCss,
} from "@palmpay/ui";
import {
  Clock,
  Code2,
  Command,
  Copy,
  FileText,
  Globe,
  Hash,
  Keyboard,
  Languages,
  Layers,
  Link2,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  PanelLeft,
  PanelRight,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";
import { getDocPage, getOrderedPages, searchDocs, type DocLocale } from "@/lib/docs-source";
import {
  buildConfigProviderSnippet,
  buildInstallPrompt,
  extractComponentNameFromPath,
} from "@/lib/install-prompt";
import { getRecentDocs } from "@/lib/platform";
import { useDocTheme } from "@/lib/theme-store";
import { useAnimatedPresence } from "@/lib/use-animated-presence";

interface PaletteItem {
  id: string;
  group: "context" | "recent" | "commands" | "pages" | "sections";
  title: string;
  subtitle?: string;
  keywords?: string;
  shortcut?: string;
  badge?: string;
  icon: ReactNode;
  active?: boolean;
  onSelect: () => void;
}

const GROUP_LABELS: Record<DocLocale, Record<PaletteItem["group"], string>> = {
  zh: {
    context: "当前上下文",
    recent: "最近访问",
    commands: "快捷指令",
    pages: "文档页面",
    sections: "章节锚点",
  },
  en: {
    context: "In this context",
    recent: "Recently visited",
    commands: "Commands",
    pages: "Documentation",
    sections: "Sections",
  },
};

const COPY = {
  zh: {
    dialogLabel: "搜索文档与指令面板",
    placeholder: "搜索文档、组件、Token，或输入 > 执行指令...",
    commandModeHint: "指令模式",
    emptyTitle: "未找到与「{q}」匹配的内容",
    emptyHint: "试试清除筛选，或直接执行常用指令：",
    clearQuery: "清空搜索",
    navigate: "切换",
    run: "执行 / 打开",
    commandsTip: "> 仅搜指令",
    copiedPrompt: "已复制 AI 安装提示词",
    copiedImport: "已复制组件导入语句",
    copiedConfig: "已复制 ConfigProvider 配置代码",
    copiedUrl: "已复制当前页面链接",
    copyFailed: "复制失败，请手动复制",
  },
  en: {
    dialogLabel: "Search docs and commands",
    placeholder: "Search docs, components, tokens, or type > for commands...",
    commandModeHint: "Commands",
    emptyTitle: 'No matches for "{q}"',
    emptyHint: "Clear the query or jump straight to a suggested action:",
    clearQuery: "Clear query",
    navigate: "Navigate",
    run: "Run / Open",
    commandsTip: "> commands",
    copiedPrompt: "Copied AI install prompt",
    copiedImport: "Copied component import",
    copiedConfig: "Copied ConfigProvider snippet",
    copiedUrl: "Copied current page link",
    copyFailed: "Copy failed — please copy manually",
  },
} as const;

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-[2px] bg-primary/15 px-0.5 text-[var(--ff-fg)]">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

function CommandPaletteContent({
  locale,
  stateClass,
  onClose,
}: {
  locale: DocLocale;
  stateClass: string;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;
  const {
    settings,
    setAppearance,
    setShape,
    setDensity,
    setSurfaceStyle,
    resetAll,
    isModified,
    leftRailOpen,
    toggleLeftRail,
    rightRailOpen,
    toggleRightRail,
    isFocusMode,
    toggleFocusMode,
    setShortcutsOpen,
    showToast,
  } = useDocsSettings();
  const { themeState, commitTheme } = useDocTheme();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const t = COPY[locale];
  const isZh = locale === "zh";

  const isCommandOnly = query.trimStart().startsWith(">");
  const normalizedQuery = (isCommandOnly ? query.trimStart().slice(1) : query).trim().toLowerCase();

  // Derive current page context (component name + page TOC)
  const currentDocSlug = useMemo(() => {
    const match = pathname.match(/^\/(?:zh|en)\/docs(?:\/(.*))?$/);
    if (!match) return null;
    return (match[1] ?? "").replace(/^\/+|\/+$/g, "");
  }, [pathname]);

  const currentDocPage = useMemo(
    () => (currentDocSlug !== null ? getDocPage(locale, currentDocSlug) : undefined),
    [locale, currentDocSlug]
  );

  const currentComponentName = useMemo(() => extractComponentNameFromPath(pathname), [pathname]);

  const switchLangPath = useCallback(
    (targetLang: DocLocale) => {
      if (pathname.startsWith("/zh")) return pathname.replace(/^\/zh/, `/${targetLang}`);
      if (pathname.startsWith("/en")) return pathname.replace(/^\/en/, `/${targetLang}`);
      return `/${targetLang}/docs`;
    },
    [pathname]
  );

  const runCopy = useCallback(
    async (text: string, successLabel: string) => {
      onClose();
      const ok = await copyToClipboard(text);
      showToast({
        label: ok ? successLabel : t.copyFailed,
        tone: ok ? "success" : "error",
      });
    },
    [onClose, showToast, t.copyFailed]
  );

  const goToUrl = useCallback(
    (url: string) => {
      onClose();
      const [pathPart, hashPart] = url.split("#");
      void navigate({ to: pathPart as never, hash: hashPart });
    },
    [navigate, onClose]
  );

  // Build intent-driven commands
  const allCommands = useMemo<PaletteItem[]>(() => {
    const commands: PaletteItem[] = [
      {
        id: "cmd-copy-prompt",
        group: "commands",
        title: isZh ? "复制 AI 安装提示词" : "Copy AI install prompt",
        subtitle: isModified
          ? isZh
            ? "已包含当前自定义主题与尺寸配置"
            : "Includes your current theme & density settings"
          : isZh
            ? "一步交给 AI 助手完成 Palm UI 接入"
            : "Paste directly into your AI coding assistant",
        keywords: "ai prompt install copy llm setup 安装 提示词 复制",
        icon: <Sparkles className="size-3.5 text-primary" />,
        onSelect: () => {
          const prompt = buildInstallPrompt({
            settings,
            themeState,
            componentName: currentComponentName,
          });
          void runCopy(prompt, t.copiedPrompt);
        },
      },
      {
        id: "cmd-copy-config",
        group: "commands",
        title: isZh ? "复制当前 <ConfigProvider> 代码" : "Copy <ConfigProvider> snippet",
        subtitle: isZh
          ? "将当前实时预览的主题色与密度导出为 JSX"
          : "Export current live accent & density as JSX",
        keywords: "configprovider jsx code export theme density 配置 代码 复制",
        icon: <Code2 className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          void runCopy(buildConfigProviderSnippet(settings, themeState), t.copiedConfig);
        },
      },
      {
        id: "cmd-theme-light",
        group: "commands",
        title: isZh ? "切换到浅色模式" : "Switch to Light theme",
        keywords: "theme light mode bright 浅色 亮色 主题",
        shortcut: "T",
        active: settings.appearance === "light",
        icon: <Sun className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          setAppearance("light", true);
        },
      },
      {
        id: "cmd-theme-dark",
        group: "commands",
        title: isZh ? "切换到深色模式" : "Switch to Dark theme",
        keywords: "theme dark mode night 深色 暗黑 主题",
        shortcut: "T",
        active: settings.appearance === "dark",
        icon: <Moon className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          setAppearance("dark", true);
        },
      },
      {
        id: "cmd-theme-system",
        group: "commands",
        title: isZh ? "主题跟随系统" : "Use System theme",
        keywords: "theme system auto os 跟随系统 主题",
        shortcut: "T",
        active: settings.appearance === "system",
        icon: <Monitor className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          setAppearance("system", true);
        },
      },
      {
        id: "cmd-density-toggle",
        group: "commands",
        title:
          settings.density === "compact"
            ? isZh
              ? "切换到标准尺寸（Default）"
              : "Switch to Default density"
            : isZh
              ? "切换到紧凑尺寸（Compact）"
              : "Switch to Compact density",
        keywords: "size density compact default 尺寸 密度 紧凑 标准",
        shortcut: "S",
        icon: <Layers className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          setDensity(settings.density === "compact" ? "default" : "compact", true);
        },
      },
      {
        id: "cmd-lang-switch",
        group: "commands",
        title: isZh ? "Switch to English (切换英文)" : "切换到中文 (Chinese)",
        keywords: "language locale zh en chinese english 语言 切换 中英",
        shortcut: "L",
        icon: <Languages className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          const nextLang: DocLocale = isZh ? "en" : "zh";
          showToast("L", nextLang === "zh" ? "语言：中文" : "Language: English");
          void navigate({ to: switchLangPath(nextLang) as never });
        },
      },
      {
        id: "cmd-focus-mode",
        group: "commands",
        title: isFocusMode
          ? isZh
            ? "退出专注阅读模式"
            : "Exit focus reading mode"
          : isZh
            ? "进入专注阅读模式"
            : "Enter focus reading mode",
        subtitle: isZh ? "一键收起或恢复左右侧边栏" : "Collapse or restore both side rails at once",
        keywords: "focus zen reading fullscreen sidebar 专注 阅读 全屏 收起",
        icon: isFocusMode ? (
          <Minimize2 className="size-3.5 text-[var(--ff-subtle)]" />
        ) : (
          <Maximize2 className="size-3.5 text-[var(--ff-subtle)]" />
        ),
        onSelect: () => {
          onClose();
          toggleFocusMode();
        },
      },
      {
        id: "cmd-toggle-left",
        group: "commands",
        title: leftRailOpen
          ? isZh
            ? "收起左侧导航栏"
            : "Collapse left sidebar"
          : isZh
            ? "展开左侧导航栏"
            : "Expand left sidebar",
        keywords: "sidebar left nav collapse expand 左侧 导航 收起 展开",
        shortcut: "[",
        icon: <PanelLeft className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          toggleLeftRail(true);
        },
      },
      {
        id: "cmd-toggle-right",
        group: "commands",
        title: rightRailOpen
          ? isZh
            ? "收起右侧设置面板"
            : "Collapse right settings panel"
          : isZh
            ? "展开右侧设置面板"
            : "Expand right settings panel",
        keywords: "panel right settings toc collapse expand 右侧 设置 目录 收起 展开",
        shortcut: "]",
        icon: <PanelRight className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          toggleRightRail(true);
        },
      },
      {
        id: "cmd-copy-url",
        group: "commands",
        title: isZh ? "复制当前页面链接" : "Copy current page link",
        keywords: "copy link url share 复制 链接 分享",
        icon: <Link2 className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          if (typeof window !== "undefined") {
            void runCopy(window.location.href, t.copiedUrl);
          }
        },
      },
      {
        id: "cmd-open-llms",
        group: "commands",
        title: isZh ? "打开 llms.txt 索引" : "Open llms.txt index",
        subtitle: isZh
          ? "面向 AI 编程助手的结构化文档清单"
          : "Machine-readable docs index for AI agents",
        keywords: "llms txt ai agent markdown 索引",
        icon: <Globe className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          window.open("/llms.txt", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "cmd-shortcuts",
        group: "commands",
        title: isZh ? "查看全部快捷键" : "View keyboard shortcuts",
        keywords: "keyboard shortcuts help cheat sheet 快捷键 帮助",
        shortcut: "?",
        icon: <Keyboard className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          setShortcutsOpen(true);
        },
      },
    ];

    if (isModified) {
      commands.push({
        id: "cmd-reset-all",
        group: "commands",
        title: isZh ? "重置全部自定义设置" : "Reset all settings to defaults",
        subtitle: isZh ? "支持撤销恢复" : "Instant with Undo",
        keywords: "reset default restore clear 重置 默认 恢复",
        icon: <RotateCcw className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          resetAll();
        },
      });
    }

    // Accent presets as instant commands
    for (const preset of THEME_PRESET_ORDER) {
      const cfg = THEME_PRESETS[preset];
      commands.push({
        id: `cmd-accent-${preset}`,
        group: "commands",
        title: isZh ? `主题色：${cfg.label}` : `Accent: ${cfg.label}`,
        subtitle: cfg.light === cfg.dark ? cfg.light : `L ${cfg.light} · D ${cfg.dark}`,
        keywords: `accent color theme ${preset} ${cfg.label} 主题色 颜色`,
        active: themeState.type === "preset" && themeState.value === preset,
        icon: (
          <span
            aria-hidden="true"
            className="size-3 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.16)]"
            style={{ backgroundColor: resolveThemeCss(preset) }}
          />
        ),
        onSelect: () => {
          onClose();
          commitTheme({ type: "preset", value: preset });
          showToast("A", isZh ? `主题色：${cfg.label}` : `Accent: ${cfg.label}`);
        },
      });
    }

    // Shape & surface style commands
    const shapeOptions = [
      { value: "sharp" as const, zh: "圆角：直角", en: "Radius: Sharp" },
      { value: "default" as const, zh: "圆角：标准", en: "Radius: Default" },
      { value: "rounded" as const, zh: "圆角：圆润", en: "Radius: Rounded" },
      { value: "pill" as const, zh: "圆角：胶囊", en: "Radius: Pill" },
    ];
    for (const opt of shapeOptions) {
      commands.push({
        id: `cmd-shape-${opt.value}`,
        group: "commands",
        title: isZh ? opt.zh : opt.en,
        keywords: `radius shape ${opt.value} 圆角 形状`,
        active: settings.shape === opt.value,
        icon: <Command className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          setShape(opt.value, true);
        },
      });
    }

    const styleOptions = [
      { value: "fluid" as const, zh: "风格：悬浮", en: "Style: Fluid" },
      { value: "flat" as const, zh: "风格：平面", en: "Style: Flat" },
      { value: "bordered" as const, zh: "风格：描边", en: "Style: Bordered" },
    ];
    for (const opt of styleOptions) {
      commands.push({
        id: `cmd-style-${opt.value}`,
        group: "commands",
        title: isZh ? opt.zh : opt.en,
        keywords: `style surface ${opt.value} 风格 材质`,
        active: settings.surfaceStyle === opt.value,
        icon: <Layers className="size-3.5 text-[var(--ff-subtle)]" />,
        onSelect: () => {
          onClose();
          setSurfaceStyle(opt.value, true);
        },
      });
    }

    return commands;
  }, [
    commitTheme,
    currentComponentName,
    isFocusMode,
    isModified,
    isZh,
    leftRailOpen,
    navigate,
    onClose,
    resetAll,
    rightRailOpen,
    runCopy,
    setAppearance,
    setDensity,
    setShape,
    setShortcutsOpen,
    setSurfaceStyle,
    settings,
    showToast,
    switchLangPath,
    t.copiedConfig,
    t.copiedPrompt,
    t.copiedUrl,
    themeState,
    toggleFocusMode,
    toggleLeftRail,
    toggleRightRail,
  ]);

  // Build final visible items (context-aware when empty, scored when searching)
  const items = useMemo<PaletteItem[]>(() => {
    if (!normalizedQuery && !isCommandOnly) {
      const result: PaletteItem[] = [];

      // 1. Context-aware items based on current route
      if (currentComponentName) {
        result.push({
          id: "ctx-copy-import",
          group: "context",
          title: isZh
            ? `复制 import { ${currentComponentName} } from "@palmpay/ui"`
            : `Copy import { ${currentComponentName} } from "@palmpay/ui"`,
          subtitle: isZh ? "当前组件快捷导入" : "Quick import for current component",
          icon: <Copy className="size-3.5 text-primary" />,
          onSelect: () => {
            void runCopy(`import { ${currentComponentName} } from "@palmpay/ui";`, t.copiedImport);
          },
        });
      }

      if (currentDocPage && currentDocPage.toc.length > 0) {
        for (const heading of currentDocPage.toc.slice(0, 3)) {
          result.push({
            id: `ctx-toc-${heading.id}`,
            group: "context",
            title: heading.text,
            subtitle: isZh
              ? `跳转至本页章节 · ${currentDocPage.frontmatter.title}`
              : `Jump to section · ${currentDocPage.frontmatter.title}`,
            badge: "§",
            icon: <Hash className="size-3.5 text-[var(--ff-subtle)]" />,
            onSelect: () => goToUrl(`${currentDocPage.url}#${heading.id}`),
          });
        }
      }

      // 2. Recently visited pages (excluding current page)
      const recent = getRecentDocs(locale)
        .filter((entry) => entry.url !== pathname)
        .slice(0, 3);
      for (const entry of recent) {
        result.push({
          id: `recent-${entry.url}`,
          group: "recent",
          title: entry.title,
          subtitle: entry.url,
          badge: "↵",
          icon: <Clock className="size-3.5 text-[var(--ff-subtle)]" />,
          onSelect: () => goToUrl(entry.url),
        });
      }

      // 3. Top high-intent commands
      const featuredCommandIds = new Set([
        "cmd-copy-prompt",
        "cmd-copy-config",
        settings.appearance === "dark" ? "cmd-theme-light" : "cmd-theme-dark",
        "cmd-focus-mode",
        "cmd-lang-switch",
      ]);
      for (const cmd of allCommands) {
        if (featuredCommandIds.has(cmd.id)) {
          result.push(cmd);
        }
      }

      // 4. All documentation pages
      const recentUrls = new Set(recent.map((r) => r.url));
      for (const page of getOrderedPages(locale)) {
        if (recentUrls.has(page.url)) continue;
        result.push({
          id: `page-${page.url}`,
          group: "pages",
          title: page.frontmatter.title,
          subtitle: page.frontmatter.description,
          badge: page.url === pathname ? (isZh ? "当前" : "Current") : "↵",
          active: page.url === pathname,
          icon: <FileText className="size-3.5 text-[var(--ff-subtle)]" />,
          onSelect: () => goToUrl(page.url),
        });
      }

      return result;
    }

    // Command-only mode (`>` prefix)
    if (isCommandOnly) {
      if (!normalizedQuery) return allCommands;
      return allCommands.filter((cmd) => {
        const hay = `${cmd.title} ${cmd.subtitle ?? ""} ${cmd.keywords ?? ""}`.toLowerCase();
        return hay.includes(normalizedQuery);
      });
    }

    // Unified query search: Docs + Sections + Matching Commands
    const docHits = searchDocs(normalizedQuery, locale);
    const pageItems: PaletteItem[] = [];
    const sectionItems: PaletteItem[] = [];

    for (const hit of docHits) {
      const item: PaletteItem = {
        id: `${hit.section ? "sec" : "page"}-${hit.url}`,
        group: hit.section ? "sections" : "pages",
        title: hit.title,
        subtitle: hit.description,
        badge: hit.section ? "§" : "↵",
        icon: hit.section ? (
          <Hash className="size-3.5 text-[var(--ff-subtle)]" />
        ) : (
          <FileText className="size-3.5 text-[var(--ff-subtle)]" />
        ),
        onSelect: () => goToUrl(hit.url),
      };
      if (hit.section) {
        sectionItems.push(item);
      } else {
        pageItems.push(item);
      }
    }

    const matchingCommands = allCommands
      .filter((cmd) => {
        const hay = `${cmd.title} ${cmd.subtitle ?? ""} ${cmd.keywords ?? ""}`.toLowerCase();
        return hay.includes(normalizedQuery);
      })
      .slice(0, 6);

    return [...pageItems, ...sectionItems, ...matchingCommands];
  }, [
    allCommands,
    currentComponentName,
    currentDocPage,
    goToUrl,
    isCommandOnly,
    isZh,
    locale,
    normalizedQuery,
    pathname,
    runCopy,
    settings.appearance,
    t.copiedImport,
  ]);

  // Group consecutive items by group for clean headers while preserving flat index
  const groupedSections = useMemo(() => {
    const groups: Array<{
      group: PaletteItem["group"];
      label: string;
      entries: Array<{ item: PaletteItem; flatIndex: number }>;
    }> = [];
    const map = new Map<PaletteItem["group"], (typeof groups)[number]>();

    items.forEach((item, flatIndex) => {
      let bucket = map.get(item.group);
      if (!bucket) {
        bucket = { group: item.group, label: GROUP_LABELS[locale][item.group], entries: [] };
        map.set(item.group, bucket);
        groups.push(bucket);
      }
      bucket.entries.push({ item, flatIndex });
    });

    return groups;
  }, [items, locale]);

  // Clamp activeIndex when list shrinks
  const clampedActiveIndex = items.length > 0 ? Math.min(activeIndex, items.length - 1) : 0;

  // Focus input on mount & restore focus on unmount
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus();
      }
    };
  }, [onClose]);

  // Keep keyboard-selected item smoothly visible inside scroll viewport
  useEffect(() => {
    const activeBtn = itemRefs.current[clampedActiveIndex];
    activeBtn?.scrollIntoView({ block: "nearest" });
  }, [clampedActiveIndex]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || (e.ctrlKey && e.key.toLowerCase() === "n")) {
      e.preventDefault();
      setActiveIndex((prev) => (items.length > 0 ? (prev + 1) % items.length : 0));
    } else if (e.key === "ArrowUp" || (e.ctrlKey && e.key.toLowerCase() === "p")) {
      e.preventDefault();
      setActiveIndex((prev) => (items.length > 0 ? (prev - 1 + items.length) % items.length : 0));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End" && items.length > 0) {
      e.preventDefault();
      setActiveIndex(items.length - 1);
    } else if (e.key === "Enter" && items[clampedActiveIndex]) {
      e.preventDefault();
      items[clampedActiveIndex].onSelect();
    }
  };

  return (
    <dialog
      open
      aria-modal="true"
      aria-label={t.dialogLabel}
      className="fixed inset-0 z-50 m-0 flex h-dvh w-full max-w-none items-start justify-center border-0 bg-transparent px-4 pt-[12vh] p-0"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`ff-backdrop fixed inset-0 bg-black/45 backdrop-blur-[3px] ${stateClass}`}
      />
      <div
        className={`t-modal relative z-10 w-full max-w-[560px] overflow-hidden rounded-[min(var(--ff-radius),16px)] border border-[var(--ff-hairline-strong)] bg-[var(--ff-surface-2)] shadow-[var(--ff-shadow-popover)] ${stateClass}`}
      >
        {/* Search / Command Input Row */}
        <div className="flex h-11 items-center gap-2.5 border-b border-[var(--ff-hairline)] px-3.5">
          {isCommandOnly ? (
            <Terminal className="size-4 shrink-0 text-primary" />
          ) : (
            <Search className="size-4 shrink-0 text-[var(--ff-subtle)]" />
          )}
          <input
            ref={inputRef}
            type="text"
            aria-label={t.dialogLabel}
            value={query}
            onKeyDown={handleInputKeyDown}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={t.placeholder}
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[var(--ff-fg)] placeholder:text-[var(--ff-subtle)] outline-none"
          />
          {isCommandOnly && (
            <span className="shrink-0 rounded-[4px] bg-primary/12 px-1.5 py-0.5 font-mono text-[10px] text-primary">
              {t.commandModeHint}
            </span>
          )}
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label={t.clearQuery}
              className="ff-btn ff-btn-ghost h-6 px-1.5 text-[11px]"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <span>{t.clearQuery}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="ff-btn ff-btn-ghost size-6 p-0"
          >
            <span aria-hidden="true" className="ff-btn-bg" />
            <X className="size-3.5" />
          </button>
        </div>

        {/* Result List or Polished Empty State */}
        <ScrollArea
          className="max-h-[380px]"
          viewportClassName="scroll-fade !h-auto max-h-[380px] p-1.5"
        >
          {items.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-8 text-center">
              <div className="text-[13px] font-medium text-[var(--ff-fg)]">
                {t.emptyTitle.replace("{q}", query.trim())}
              </div>
              <p className="mt-1 text-[12px] text-[var(--ff-subtle)]">{t.emptyHint}</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  className="ff-btn ff-btn-tint h-7 px-2.5 text-[11.5px]"
                >
                  <span aria-hidden="true" className="ff-btn-bg" />
                  <span>{t.clearQuery}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("> ");
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  className="ff-btn ff-btn-ghost h-7 px-2.5 text-[11.5px]"
                >
                  <span aria-hidden="true" className="ff-btn-bg" />
                  <Terminal className="size-3" />
                  <span>{isZh ? "浏览所有指令" : "Browse commands"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => goToUrl(`/${locale}/docs/components/button`)}
                  className="ff-btn ff-btn-ghost h-7 px-2.5 text-[11.5px]"
                >
                  <span aria-hidden="true" className="ff-btn-bg" />
                  <span>Button</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2 py-0.5">
              {groupedSections.map((section) => (
                <div key={section.group} className="flex flex-col gap-0.5">
                  <div className="flex items-center justify-between px-2.5 pt-1 pb-0.5 text-[10.5px] font-medium text-[var(--ff-subtle)] select-none">
                    <span>{section.label}</span>
                    <span className="pp-tabular-nums font-mono text-[10px]">
                      {section.entries.length}
                    </span>
                  </div>
                  <ul className="flex flex-col gap-0.5">
                    {section.entries.map(({ item, flatIndex }) => {
                      const isActive = flatIndex === clampedActiveIndex;
                      return (
                        <li key={item.id}>
                          <button
                            id={`ff-cmd-${item.id}`}
                            ref={(el) => {
                              itemRefs.current[flatIndex] = el;
                            }}
                            type="button"
                            aria-current={isActive ? "true" : undefined}
                            onMouseEnter={() => setActiveIndex(flatIndex)}
                            onClick={item.onSelect}
                            className={`relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-[min(var(--ff-radius),8px)] px-2.5 py-2 text-left transition-colors duration-75 ${
                              isActive
                                ? "bg-[var(--ff-active)] text-[var(--ff-fg)]"
                                : "text-[var(--ff-muted)]"
                            }`}
                          >
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className="absolute top-2 bottom-2 left-0 w-[2.5px] rounded-full bg-primary"
                              />
                            )}
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="flex size-4 shrink-0 items-center justify-center">
                                {item.icon}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 truncate text-[13px] text-[var(--ff-fg)]">
                                  <span className="truncate">
                                    <HighlightMatch text={item.title} query={normalizedQuery} />
                                  </span>
                                  {item.active && (
                                    <span
                                      aria-hidden="true"
                                      className="size-1.5 shrink-0 rounded-full bg-primary"
                                    />
                                  )}
                                </div>
                                {item.subtitle && (
                                  <div className="truncate text-[11.5px] text-[var(--ff-subtle)]">
                                    <HighlightMatch text={item.subtitle} query={normalizedQuery} />
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              {item.shortcut && <kbd className="ff-kbd">{item.shortcut}</kbd>}
                              {item.badge && (
                                <span className="font-mono text-[10px] text-[var(--ff-subtle)]">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Footer Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-3.5 py-2 text-[11px] text-[var(--ff-subtle)]">
          <div className="flex items-center gap-3">
            <span>↑↓ {t.navigate}</span>
            <span>↵ {t.run}</span>
            <button
              type="button"
              onClick={() => {
                setQuery(isCommandOnly ? "" : "> ");
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              className="cursor-pointer font-mono text-[10.5px] text-[var(--ff-subtle)] transition-colors hover:text-[var(--ff-fg)]"
            >
              {t.commandsTip}
            </button>
          </div>
          <kbd className="ff-kbd">ESC</kbd>
        </div>
      </div>
    </dialog>
  );
}

export function SearchDialog({ locale }: { locale: DocLocale }) {
  const { searchOpen, setSearchOpen } = useDocsSettings();
  const { mounted, stateClass } = useAnimatedPresence(searchOpen, 150);

  if (!mounted) return null;
  return (
    <CommandPaletteContent
      locale={locale}
      stateClass={stateClass}
      onClose={() => setSearchOpen(false)}
    />
  );
}
