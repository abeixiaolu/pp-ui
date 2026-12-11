import { useEffect, useMemo, useState } from "react";
import * as Icons from "@palmpay/icons";
import { type IconCategory, type IconComponent } from "@palmpay/icons";
import { ICONS_META } from "@palmpay/icons/meta";
import { Input } from "@palmpay/ui";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";

type FilterCategory = "all" | IconCategory;

const ICON_MAP = Icons as unknown as Record<string, IconComponent>;

const SIZES = [16, 20, 24, 32] as const;
const COPY_FEEDBACK_MS = 1200;

const SEGMENT_BUTTON =
  "relative cursor-pointer px-1.5 py-1 text-site-caption text-(--ff-muted) hover:text-(--ff-fg) data-active:text-(--ff-fg)";

const SEGMENT_UNDERLINE = "pointer-events-none absolute inset-x-1.5 bottom-0 h-px bg-(--ff-fg)";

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
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const { showToast } = useDocsSettings();

  const isZh = locale === "zh";

  const counts = useMemo(() => {
    const result = { outline: 0, filled: 0, colored: 0 };
    for (const item of ICONS_META) {
      result[item.category] += 1;
    }
    return result;
  }, []);

  const showCategoryFilter = counts.filled > 0 || counts.colored > 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ICONS_META.filter((item) => {
      if (showCategoryFilter && category !== "all" && item.category !== category) {
        return false;
      }
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.slug.toLowerCase().includes(q);
    });
  }, [category, query, showCategoryFilter]);

  useEffect(() => {
    if (!copiedName) return;
    const timer = window.setTimeout(() => {
      setCopiedName(null);
    }, COPY_FEEDBACK_MS);
    return () => window.clearTimeout(timer);
  }, [copiedName]);

  const categories: { key: FilterCategory; label: string }[] = [
    { key: "all", label: isZh ? "全部" : "All" },
    { key: "outline", label: isZh ? "线性" : "Outline" },
    { key: "filled", label: isZh ? "面性" : "Filled" },
    { key: "colored", label: isZh ? "多色" : "Colored" },
  ];

  const handleCopy = async (name: string) => {
    const snippet = `<${name} />`;
    await copyToClipboard(snippet);
    setCopiedName(name);
    showToast(isZh ? `已复制 ${snippet}` : `Copied ${snippet}`);
  };

  return (
    <div className="not-prose my-6 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isZh ? `搜索 ${ICONS_META.length} 个图标...` : `Search ${ICONS_META.length} icons...`
            }
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {showCategoryFilter ? (
            <div
              className="inline-flex items-center gap-0.5"
              role="group"
              aria-label={isZh ? "分类" : "Category"}
            >
              {categories.map((item) => {
                const active = category === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    data-active={active ? "" : undefined}
                    onClick={() => setCategory(item.key)}
                    className={SEGMENT_BUTTON}
                  >
                    {item.label}
                    {active ? <span aria-hidden className={SEGMENT_UNDERLINE} /> : null}
                  </button>
                );
              })}
            </div>
          ) : null}

          <div
            className="inline-flex items-center gap-0.5"
            role="group"
            aria-label={isZh ? "尺寸" : "Size"}
          >
            {SIZES.map((s) => {
              const active = size === s;
              return (
                <button
                  key={s}
                  type="button"
                  data-active={active ? "" : undefined}
                  onClick={() => setSize(s)}
                  className={`pp-tabular-nums ${SEGMENT_BUTTON}`}
                >
                  {s}
                  {active ? <span aria-hidden className={SEGMENT_UNDERLINE} /> : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-(--ff-radius-frame) border border-(--ff-hairline) bg-(--ff-hairline)">
        {filtered.length === 0 ? (
          <div className="flex min-h-40 items-center justify-center bg-(--ff-surface-2) px-4 py-10 text-site-caption text-(--ff-muted)">
            {isZh ? "未找到匹配的图标" : "No matching icons found"}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-px sm:grid-cols-4">
            {filtered.map((item) => {
              const IconComp = ICON_MAP[item.name];
              if (!IconComp) return null;
              const snippet = `<${item.name} />`;
              const copied = copiedName === item.name;
              const copyHint = isZh ? `复制 ${snippet}` : `Copy ${snippet}`;
              return (
                <button
                  key={item.name}
                  type="button"
                  title={copyHint}
                  aria-label={copyHint}
                  onClick={() => void handleCopy(item.name)}
                  className="group flex cursor-pointer flex-col items-center bg-(--ff-surface-2) px-2 pb-3 pt-2 text-(--ff-fg) hover:bg-(--ff-surface-1) focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-(--ff-fg)"
                >
                  <span className="flex h-14 w-full items-center justify-center">
                    <IconComp size={size} />
                  </span>
                  <span
                    className={`w-full truncate text-center font-mono text-site-micro ${
                      copied ? "text-(--ff-fg)" : "text-(--ff-muted) group-hover:text-(--ff-fg)"
                    }`}
                  >
                    {copied ? (isZh ? "已复制" : "Copied") : item.slug}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
