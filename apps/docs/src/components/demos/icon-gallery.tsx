import { useMemo, useState } from "react";
import * as Icons from "@palmpay/icons";
import type { IconCategory, IconComponent } from "@palmpay/icons";
import { ICONS_META } from "@palmpay/icons/meta";
import { Input } from "@palmpay/ui";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";

type FilterCategory = "all" | IconCategory;

const ICON_MAP = Icons as unknown as Record<string, IconComponent>;

const SIZES = [16, 20, 24, 32] as const;

export interface IconGalleryProps {
  /**
   * Display language of the icon gallery UI.
   * @zh 图标库浏览器的显示语言。
   * @default "zh"
   */
  locale?: "zh" | "en";
}

export function IconGallery({ locale = "zh" }: IconGalleryProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FilterCategory>("all");
  const [size, setSize] = useState<number>(24);
  const { showToast } = useDocsSettings();

  const isZh = locale === "zh";

  const counts = useMemo(() => {
    const result: Record<FilterCategory, number> = {
      all: ICONS_META.length,
      outline: 0,
      filled: 0,
      colored: 0,
    };
    for (const item of ICONS_META) {
      result[item.category] += 1;
    }
    return result;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ICONS_META.filter((item) => {
      if (category !== "all" && item.category !== category) {
        return false;
      }
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.slug.toLowerCase().includes(q);
    });
  }, [category, query]);

  const categories: { key: FilterCategory; label: string }[] = [
    { key: "all", label: isZh ? "全部" : "All" },
    { key: "outline", label: isZh ? "线性" : "Outline" },
    { key: "filled", label: isZh ? "面性" : "Filled" },
    { key: "colored", label: isZh ? "多色" : "Colored" },
  ];

  const handleCopy = async (name: string) => {
    const snippet = `<${name} />`;
    await copyToClipboard(snippet);
    showToast(isZh ? `已复制 ${snippet}` : `Copied ${snippet}`);
  };

  return (
    <div className="not-prose my-6 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <Input
            value={query}
            onValueChange={setQuery}
            placeholder={
              isZh ? `搜索 ${ICONS_META.length} 个图标...` : `Search ${ICONS_META.length} icons...`
            }
            allowClear
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-pp-md border border-border-muted bg-container p-0.5">
            {categories.map((item) => {
              const active = category === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  data-active={active ? "" : undefined}
                  onClick={() => setCategory(item.key)}
                  className="cursor-pointer rounded-pp-sm px-2.5 py-1 text-pp-sm font-medium text-subtle transition-colors hover:text-main data-active:bg-primary data-active:text-white"
                >
                  {item.label} ({counts[item.key]})
                </button>
              );
            })}
          </div>

          <div className="inline-flex rounded-pp-md border border-border-muted bg-container p-0.5">
            {SIZES.map((s) => {
              const active = size === s;
              return (
                <button
                  key={s}
                  type="button"
                  data-active={active ? "" : undefined}
                  onClick={() => setSize(s)}
                  className="pp-tabular-nums cursor-pointer rounded-pp-sm px-2 py-1 text-pp-sm text-subtle transition-colors hover:text-main data-active:bg-fill-secondary data-active:font-medium data-active:text-main"
                >
                  {s}px
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-pp-lg border border-dashed border-border-muted py-12 text-center text-pp-md text-subtle">
          {category === "colored" && counts.colored === 0
            ? isZh
              ? "暂无多色图标，将 SVG 放入 packages/icons/svg/colored/ 并运行 pnpm icons:gen 即可自动生成。"
              : "No colored icons yet. Place SVGs into packages/icons/svg/colored/ and run pnpm icons:gen."
            : isZh
              ? "未找到匹配的图标"
              : "No matching icons found"}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((item) => {
            const IconComp = ICON_MAP[item.name];
            if (!IconComp) return null;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => void handleCopy(item.name)}
                className="group flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-pp-lg border border-border-muted bg-container px-3 py-4 text-main transition-colors hover:border-primary hover:bg-fill-secondary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <span className="flex size-10 items-center justify-center text-main transition-transform group-hover:scale-110">
                  <IconComp size={size} />
                </span>
                <span className="max-w-full truncate text-pp-sm text-subtle group-hover:text-main">
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
