import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Kbd,
  KbdGroup,
  ScrollArea,
} from "@palmpay/ui";
import { Keyboard } from "lucide-react";
import { useDocsSettings } from "@/lib/docs-settings";
import type { DocLocale } from "@/lib/docs-source";

interface ShortcutGroup {
  title: string;
  items: Array<{ keys: string[]; desc: string }>;
}

export function ShortcutsDialog({ locale }: { locale: DocLocale }) {
  const { shortcutsOpen, setShortcutsOpen } = useDocsSettings();
  const isZh = locale === "zh";

  const groups: ShortcutGroup[] = isZh
    ? [
        {
          title: "指令与导航",
          items: [
            { keys: ["Mod+K", "/"], desc: "打开搜索与指令面板" },
            { keys: [">"], desc: "在指令面板中仅筛选可执行指令" },
            { keys: ["Alt+←", "Alt+→"], desc: "上一篇 / 下一篇文档" },
            { keys: ["?"], desc: "打开 / 关闭此快捷键说明" },
          ],
        },
        {
          title: "实时主题与样式预览",
          items: [
            { keys: ["T"], desc: "循环切换明暗主题（系统 / 浅色 / 深色）" },
            { keys: ["A"], desc: "循环切换 6 套业务线主题色" },
            { keys: ["R"], desc: "循环切换圆角阶梯（直角 / 标准 / 圆润 / 胶囊）" },
            { keys: ["F"], desc: "循环切换全局字体（Inter / Geist Serif / 自定义）" },
            { keys: ["L"], desc: "中英文文档实时切换" },
          ],
        },
        {
          title: "布局与撤销",
          items: [
            { keys: ["["], desc: "收起 / 展开左侧导航栏" },
            { keys: ["]"], desc: "收起 / 展开右侧设置与目录" },
            { keys: ["Mod+Z"], desc: "当撤销提示出现时，一键恢复之前的状态" },
          ],
        },
      ]
    : [
        {
          title: "Commands & Navigation",
          items: [
            { keys: ["Mod+K", "/"], desc: "Open Command Palette & search" },
            { keys: [">"], desc: "Filter executable commands inside palette" },
            { keys: ["Alt+←", "Alt+→"], desc: "Previous / Next documentation page" },
            { keys: ["?"], desc: "Toggle this keyboard shortcuts sheet" },
          ],
        },
        {
          title: "Live Theme & Preview",
          items: [
            { keys: ["T"], desc: "Cycle appearance (System / Light / Dark)" },
            { keys: ["A"], desc: "Cycle 6 business accent presets" },
            { keys: ["R"], desc: "Cycle border radius (Sharp / Default / Rounded / Pill)" },
            { keys: ["F"], desc: "Cycle global font (Inter / Geist Serif / Custom)" },
            { keys: ["L"], desc: "Switch language (中文 / English)" },
          ],
        },
        {
          title: "Layout & Undo",
          items: [
            { keys: ["["], desc: "Toggle left navigation sidebar" },
            { keys: ["]"], desc: "Toggle right settings & outline panel" },
            { keys: ["Mod+Z"], desc: "Undo last reset or layout change while toast is active" },
          ],
        },
      ];

  return (
    <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
      <DialogContent size="md" className="p-0 overflow-hidden">
        <DialogHeader className="border-b border-(--ff-hairline) px-4 py-4 pr-12">
          <DialogTitle className="flex items-center gap-2 text-pp-md font-medium">
            <Keyboard className="size-4 text-(--ff-subtle)" />
            <span>{isZh ? "键盘快捷键" : "Keyboard shortcuts"}</span>
          </DialogTitle>
        </DialogHeader>

        <ScrollArea
          className="max-h-[70vh]"
          viewportClassName="scroll-fade h-auto! max-h-[70vh] p-4"
        >
          <div className="space-y-5">
            {groups.map((group) => (
              <section key={group.title} className="space-y-2">
                <h3 className="text-[11px] font-medium text-(--ff-subtle)">{group.title}</h3>
                <ul className="divide-y divide-(--ff-hairline) rounded-[min(var(--ff-radius),10px)] border border-(--ff-hairline) bg-(--ff-surface-1)">
                  {group.items.map((item) => (
                    <li
                      key={item.desc}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-[12.5px]"
                    >
                      <span className="text-(--ff-muted)">{item.desc}</span>
                      <span className="flex shrink-0 items-center gap-2">
                        {item.keys.map((k, idx) => (
                          <KbdGroup key={`${k}-${idx}`} keys={k} size="sm" />
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </ScrollArea>

        <div className="flex items-center justify-between border-t border-(--ff-hairline) bg-(--ff-surface-1) px-4 py-2 text-[11px] text-(--ff-subtle)">
          <span>
            {isZh ? "单键快捷键在输入框聚焦时自动暂停" : "Single-key shortcuts pause while typing"}
          </span>
          <Kbd size="sm">ESC</Kbd>
        </div>
      </DialogContent>
    </Dialog>
  );
}
