import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import {
  Badge,
  Button,
  CommandMenu,
  CommandMenuDialog,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  Kbd,
  KbdGroup,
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
    activeTag: "当前",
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
    activeTag: "Active",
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
      <mark className="rounded-xs bg-primary/15 px-0.5 text-main">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

function CommandPaletteContent({ locale, onClose }: { locale: DocLocale; onClose: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;
  const {
    settings,
    setAppearance,
    setShape,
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
  const inputRef = useRef<HTMLInputElement>(null);
  const t = COPY[locale];
  const isZh = locale === "zh";

  const isCommandOnly = query.trimStart().startsWith(">");
  const normalizedQuery = (isCommandOnly ? query.trimStart().slice(1) : query).trim().toLowerCase();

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

  const allCommands = useMemo<PaletteItem[]>(() => {
    const commands: PaletteItem[] = [
      {
        id: "cmd-copy-prompt",
        group: "commands",
        title: isZh ? "复制 AI 安装提示词" : "Copy AI install prompt",
        subtitle: isModified
          ? isZh
            ? "已包含当前自定义主题配置"
            : "Includes your current theme settings"
          : isZh
            ? "一步交给 AI 助手完成 Palm UI 接入"
            : "Paste directly into your AI coding assistant",
        keywords: "ai prompt install copy llm setup 安装 提示词 复制",
        icon: <Sparkles className="text-primary" />,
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
        subtitle: isZh ? "将当前实时预览的主题色导出为 JSX" : "Export current live accent as JSX",
        keywords: "configprovider jsx code export theme 配置 代码 复制",
        icon: <Code2 />,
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
        icon: <Sun />,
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
        icon: <Moon />,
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
        icon: <Monitor />,
        onSelect: () => {
          onClose();
          setAppearance("system", true);
        },
      },
      {
        id: "cmd-lang-switch",
        group: "commands",
        title: isZh ? "Switch to English (切换英文)" : "切换到中文 (Chinese)",
        keywords: "language locale zh en chinese english 语言 切换 中英",
        shortcut: "L",
        icon: <Languages />,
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
        icon: isFocusMode ? <Minimize2 /> : <Maximize2 />,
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
        icon: <PanelLeft />,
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
        icon: <PanelRight />,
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
        icon: <Link2 />,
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
        icon: <Globe />,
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
        icon: <Keyboard />,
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
        icon: <RotateCcw />,
        onSelect: () => {
          onClose();
          resetAll();
        },
      });
    }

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
        icon: <Command />,
        onSelect: () => {
          onClose();
          setShape(opt.value, true);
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
    setShape,
    setShortcutsOpen,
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

  const items = useMemo<PaletteItem[]>(() => {
    if (!normalizedQuery && !isCommandOnly) {
      const result: PaletteItem[] = [];

      if (currentComponentName) {
        result.push({
          id: "ctx-copy-import",
          group: "context",
          title: isZh
            ? `复制 import { ${currentComponentName} } from "@palmpay/ui"`
            : `Copy import { ${currentComponentName} } from "@palmpay/ui"`,
          subtitle: isZh ? "当前组件快捷导入" : "Quick import for current component",
          icon: <Copy className="text-primary" />,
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
            icon: <Hash />,
            onSelect: () => goToUrl(`${currentDocPage.url}#${heading.id}`),
          });
        }
      }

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
          icon: <Clock />,
          onSelect: () => goToUrl(entry.url),
        });
      }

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
          icon: <FileText />,
          onSelect: () => goToUrl(page.url),
        });
      }

      return result;
    }

    if (isCommandOnly) {
      if (!normalizedQuery) return allCommands;
      return allCommands.filter((cmd) => {
        const hay = `${cmd.title} ${cmd.subtitle ?? ""} ${cmd.keywords ?? ""}`.toLowerCase();
        return hay.includes(normalizedQuery);
      });
    }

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
        icon: hit.section ? <Hash /> : <FileText />,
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

  const groupedSections = useMemo(() => {
    const groups: Array<{
      group: PaletteItem["group"];
      label: string;
      entries: PaletteItem[];
    }> = [];
    const map = new Map<PaletteItem["group"], (typeof groups)[number]>();

    for (const item of items) {
      let bucket = map.get(item.group);
      if (!bucket) {
        bucket = { group: item.group, label: GROUP_LABELS[locale][item.group], entries: [] };
        map.set(item.group, bucket);
        groups.push(bucket);
      }
      bucket.entries.push(item);
    }

    return groups;
  }, [items, locale]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <CommandMenu>
      <CommandMenuInput
        ref={inputRef}
        type="text"
        aria-label={t.dialogLabel}
        value={query}
        onValueChange={setQuery}
        placeholder={t.placeholder}
        leadingIcon={
          isCommandOnly ? (
            <Terminal className="size-4 text-primary" />
          ) : (
            <Search className="size-4 text-assist" />
          )
        }
        trailing={
          <>
            {isCommandOnly && (
              <Badge tone="primary" variant="subtle" size="sm" className="font-mono">
                {t.commandModeHint}
              </Badge>
            )}
            {query && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label={t.clearQuery}
                className="px-1.5 text-pp-body-compact"
              >
                {t.clearQuery}
              </Button>
            )}
            <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close">
              <X className="size-3.5" />
            </Button>
          </>
        }
      />

      <CommandMenuList
        label={t.dialogLabel}
        className="max-h-95"
        viewportClassName="scroll-fade h-auto! max-h-95"
      >
        {items.length === 0 ? (
          <CommandMenuEmpty className="flex-col">
            <div className="text-pp-md font-medium text-main">
              {t.emptyTitle.replace("{q}", query.trim())}
            </div>
            <p className="mt-1 text-pp-sm text-assist">{t.emptyHint}</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
              <Button
                variant="filled"
                size="sm"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
              >
                {t.clearQuery}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leadingIcon={<Terminal className="size-3" />}
                onClick={() => {
                  setQuery("> ");
                  inputRef.current?.focus();
                }}
              >
                {isZh ? "浏览所有指令" : "Browse commands"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => goToUrl(`/${locale}/docs/components/button`)}
              >
                Button
              </Button>
            </div>
          </CommandMenuEmpty>
        ) : (
          groupedSections.map((section) => (
            <CommandMenuGroup
              key={section.group}
              heading={
                <span className="flex items-center justify-between">
                  <span>{section.label}</span>
                  <span className="pp-tabular-nums font-mono text-pp-body-compact">
                    {section.entries.length}
                  </span>
                </span>
              }
            >
              {section.entries.map((item) => (
                <CommandMenuItem
                  key={item.id}
                  id={`ff-cmd-${item.id}`}
                  icon={item.icon}
                  description={
                    item.subtitle ? (
                      <HighlightMatch text={item.subtitle} query={normalizedQuery} />
                    ) : undefined
                  }
                  shortcut={item.shortcut}
                  badge={
                    item.active ? (
                      <Badge tone="primary" variant="dot" size="sm">
                        {item.badge ?? t.activeTag}
                      </Badge>
                    ) : item.badge ? (
                      <span className="font-mono text-pp-body-compact text-assist">
                        {item.badge}
                      </span>
                    ) : undefined
                  }
                  active={item.active || undefined}
                  onSelect={item.onSelect}
                >
                  <HighlightMatch text={item.title} query={normalizedQuery} />
                </CommandMenuItem>
              ))}
            </CommandMenuGroup>
          ))
        )}
      </CommandMenuList>

      <CommandMenuFooter>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <KbdGroup keys={["↑", "↓"]} size="sm" />
            <span>{t.navigate}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Kbd size="sm">↵</Kbd>
            <span>{t.run}</span>
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery(isCommandOnly ? "" : "> ");
              inputRef.current?.focus();
            }}
            className="h-5 min-h-5 px-1.5 font-mono text-pp-body-compact"
          >
            {t.commandsTip}
          </Button>
        </div>
        <Kbd size="sm">ESC</Kbd>
      </CommandMenuFooter>
    </CommandMenu>
  );
}

export function SearchDialog({ locale }: { locale: DocLocale }) {
  const { searchOpen, setSearchOpen } = useDocsSettings();

  return (
    <CommandMenuDialog
      open={searchOpen}
      onOpenChange={setSearchOpen}
      label={COPY[locale].dialogLabel}
    >
      <CommandPaletteContent locale={locale} onClose={() => setSearchOpen(false)} />
    </CommandMenuDialog>
  );
}
