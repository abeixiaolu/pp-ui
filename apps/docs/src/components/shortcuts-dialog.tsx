import { useEffect } from "react";
import { Keyboard, X } from "lucide-react";
import { useDocsSettings } from "@/lib/docs-settings";
import type { DocLocale } from "@/lib/docs-source";
import { formatModKey, useIsMac } from "@/lib/platform";
import { useAnimatedPresence } from "@/lib/use-animated-presence";

interface ShortcutGroup {
  title: string;
  items: Array<{ keys: string[]; desc: string }>;
}

function ShortcutsDialogContent({
  locale,
  stateClass,
  onClose,
}: {
  locale: DocLocale;
  stateClass: string;
  onClose: () => void;
}) {
  const isMac = useIsMac();
  const isZh = locale === "zh";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const modK = formatModKey(isMac, "K");
  const modZ = formatModKey(isMac, "Z");
  const altKey = isMac ? "⌥" : "Alt";

  const groups: ShortcutGroup[] = isZh
    ? [
        {
          title: "指令与导航",
          items: [
            { keys: [modK, "/"], desc: "打开搜索与指令面板" },
            { keys: [">"], desc: "在指令面板中仅筛选可执行指令" },
            { keys: [`${altKey}←`, `${altKey}→`], desc: "上一篇 / 下一篇文档" },
            { keys: ["?"], desc: "打开 / 关闭此快捷键说明" },
          ],
        },
        {
          title: "实时主题与样式预览",
          items: [
            { keys: ["T"], desc: "循环切换明暗主题（系统 / 浅色 / 深色）" },
            { keys: ["A"], desc: "循环切换 6 套业务线主题色" },
            { keys: ["R"], desc: "循环切换圆角阶梯（直角 / 标准 / 圆润 / 胶囊）" },
            { keys: ["S"], desc: "切换组件密度（标准 / 紧凑）" },
            { keys: ["V"], desc: "切换表面材质（悬浮 / 平面 / 描边）" },
            { keys: ["L"], desc: "中英文文档实时切换" },
          ],
        },
        {
          title: "布局与撤销",
          items: [
            { keys: ["["], desc: "收起 / 展开左侧导航栏" },
            { keys: ["]"], desc: "收起 / 展开右侧设置与目录" },
            { keys: [modZ], desc: "当撤销提示出现时，一键恢复之前的状态" },
          ],
        },
      ]
    : [
        {
          title: "Commands & Navigation",
          items: [
            { keys: [modK, "/"], desc: "Open Command Palette & search" },
            { keys: [">"], desc: "Filter executable commands inside palette" },
            { keys: [`${altKey}←`, `${altKey}→`], desc: "Previous / Next documentation page" },
            { keys: ["?"], desc: "Toggle this keyboard shortcuts sheet" },
          ],
        },
        {
          title: "Live Theme & Preview",
          items: [
            { keys: ["T"], desc: "Cycle appearance (System / Light / Dark)" },
            { keys: ["A"], desc: "Cycle 6 business accent presets" },
            { keys: ["R"], desc: "Cycle border radius (Sharp / Default / Rounded / Pill)" },
            { keys: ["S"], desc: "Toggle density (Default / Compact)" },
            { keys: ["V"], desc: "Cycle surface style (Fluid / Flat / Bordered)" },
            { keys: ["L"], desc: "Switch language (中文 / English)" },
          ],
        },
        {
          title: "Layout & Undo",
          items: [
            { keys: ["["], desc: "Toggle left navigation sidebar" },
            { keys: ["]"], desc: "Toggle right settings & outline panel" },
            { keys: [modZ], desc: "Undo last reset or layout change while toast is active" },
          ],
        },
      ];

  return (
    <dialog
      open
      aria-modal="true"
      aria-label={isZh ? "键盘快捷键" : "Keyboard shortcuts"}
      className="fixed inset-0 z-50 m-0 flex h-dvh w-full max-w-none items-center justify-center border-0 bg-transparent px-4 p-0"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`ff-backdrop fixed inset-0 bg-black/40 backdrop-blur-[2px] ${stateClass}`}
      />
      <div
        className={`t-modal relative z-10 w-full max-w-[480px] overflow-hidden rounded-[var(--ff-radius)] border border-[var(--ff-hairline-strong)] bg-[var(--ff-surface-2)] shadow-[var(--ff-shadow-popover)] ${stateClass}`}
      >
        <div className="flex h-11 items-center justify-between border-b border-[var(--ff-hairline)] px-4">
          <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--ff-fg)]">
            <Keyboard className="size-4 text-[var(--ff-subtle)]" />
            <span>{isZh ? "键盘快捷键" : "Keyboard shortcuts"}</span>
          </div>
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

        <div className="max-h-[70vh] space-y-5 overflow-y-auto p-4">
          {groups.map((group) => (
            <section key={group.title} className="space-y-2">
              <h3 className="text-[11px] font-medium text-[var(--ff-subtle)]">{group.title}</h3>
              <ul className="divide-y divide-[var(--ff-hairline)] rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)]">
                {group.items.map((item) => (
                  <li
                    key={item.desc}
                    className="flex items-center justify-between gap-3 px-3 py-2 text-[12.5px]"
                  >
                    <span className="text-[var(--ff-muted)]">{item.desc}</span>
                    <span className="flex shrink-0 items-center gap-1">
                      {item.keys.map((k, idx) => (
                        <kbd
                          key={`${k}-${idx}`}
                          className="inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] border border-[var(--ff-hairline-strong)] bg-[var(--ff-surface-2)] px-1.5 font-mono text-[10.5px] text-[var(--ff-fg)]"
                        >
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-4 py-2 text-[11px] text-[var(--ff-subtle)]">
          <span>
            {isZh ? "单键快捷键在输入框聚焦时自动暂停" : "Single-key shortcuts pause while typing"}
          </span>
          <span className="font-mono text-[10.5px]">ESC</span>
        </div>
      </div>
    </dialog>
  );
}

export function ShortcutsDialog({ locale }: { locale: DocLocale }) {
  const { shortcutsOpen, setShortcutsOpen } = useDocsSettings();
  const { mounted, stateClass } = useAnimatedPresence(shortcutsOpen, 150);

  if (!mounted) return null;
  return (
    <ShortcutsDialogContent
      locale={locale}
      stateClass={stateClass}
      onClose={() => setShortcutsOpen(false)}
    />
  );
}
