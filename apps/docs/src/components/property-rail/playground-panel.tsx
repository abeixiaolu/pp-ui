"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Button,
  Input,
  Kbd,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@palmpay/ui";
import { CloseIcon, SearchIcon, ShuffleIcon } from "@palmpay/icons";
import { RailGroup } from "./rail-group";
import { RailHairline } from "./rail-hairline";
import { RailFluidScope } from "./rail-fluid-scope";
import { useKeyCapPulse } from "./value-flip";

export type PlaygroundSection = {
  id: string;
  /** 分区标题；缺省则不渲染分区头（单组件 playground 常用） */
  label?: string;
  rows: PlaygroundRow[];
};

export type PlaygroundRow = {
  id: string;
  label: string;
  /** 用于搜索匹配的当前值文案 */
  valueText?: string;
  disabled?: boolean;
  render: () => ReactNode;
};

export function PlaygroundPanel({
  title = "Playground variant",
  sections,
  onShuffle,
  searchThreshold = 8,
  className,
  spacing = "playground",
  popupOpen,
}: {
  title?: ReactNode;
  sections: PlaygroundSection[];
  onShuffle?: () => void;
  searchThreshold?: number;
  className?: string;
  spacing?: "default" | "playground" | "none";
  popupOpen?: boolean;
}) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const searchId = useId();
  const { pulsing, pulse } = useKeyCapPulse();

  const controlCount = useMemo(
    () => sections.reduce((sum, s) => sum + s.rows.length, 0),
    [sections]
  );
  const showSearch = controlCount >= searchThreshold;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;

    return sections
      .map((section) => {
        const sectionHit = (section.label ?? "").toLowerCase().includes(q);
        const rows = sectionHit
          ? section.rows
          : section.rows.filter(
              (row) =>
                row.label.toLowerCase().includes(q) ||
                (row.valueText ?? "").toLowerCase().includes(q)
            );
        return { ...section, rows };
      })
      .filter((section) => section.rows.length > 0);
  }, [sections, query]);

  const handleShuffle = useCallback(() => {
    pulse();
    onShuffle?.();
  }, [onShuffle, pulse]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const editable =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable;

      if (e.key === "/" && !editable && showSearch) {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }

      if ((e.key === "x" || e.key === "X") && !editable && onShuffle) {
        e.preventDefault();
        handleShuffle();
        return;
      }

      if (e.key === "Escape" && showSearch && query) {
        e.preventDefault();
        setQuery("");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleShuffle, onShuffle, query, showSearch]);

  // span 包一层避免 Button 把 Kbd+图标判成 iconOnly
  const shuffleAction = onShuffle ? (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleShuffle}
            aria-label="Shuffle"
            aria-keyshortcuts="X"
            className="h-7 gap-1 rounded-[min(var(--ff-radius),8px)] px-1.5 text-(--ff-subtle) hover:text-(--ff-fg)"
          />
        }
      >
        <span className="inline-flex items-center gap-1">
          <Kbd
            aria-hidden
            className={cn(
              "transition-transform duration-fast",
              pulsing && "scale-90"
            )}
          >
            X
          </Kbd>
          <ShuffleIcon className="size-3.5" />
        </span>
      </TooltipTrigger>
      <TooltipContent>Shuffle</TooltipContent>
    </Tooltip>
  ) : null;

  return (
    <RailGroup
      title={title}
      action={shuffleAction}
      spacing={spacing}
      className={className}
    >
      <RailFluidScope popupOpen={popupOpen}>
        {showSearch ? (
          <div className="relative z-10 flex h-8 items-center gap-2 px-2">
            <SearchIcon className="size-4 shrink-0 text-(--ff-subtle)" />
            <Input
              ref={searchRef}
              id={searchId}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search…"
              aria-label="Search playground options"
              className="h-7 min-w-0 flex-1 border-0 bg-transparent px-0 text-base shadow-none sm:text-site-body md:text-site-body"
            />
            {query ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="size-6 shrink-0"
              >
                <CloseIcon className="size-3.5" />
              </Button>
            ) : (
              <Kbd aria-hidden className="hidden sm:inline-flex">
                /
              </Kbd>
            )}
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <p className="text-site-body px-2 py-2 text-(--ff-subtle)">No option matches</p>
        ) : (
          filtered.map((section, idx) => (
            <div key={section.id}>
              {idx > 0 ? <RailHairline className="my-1" /> : null}
              {section.label ? (
                <div
                  className="text-site-body px-2 pt-1 pb-0.5 font-medium text-(--ff-fg)"
                  style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
                >
                  {section.label}
                </div>
              ) : null}
              {section.rows.map((row) => (
                <div key={row.id} data-disabled={row.disabled ? "" : undefined}>
                  {row.render()}
                </div>
              ))}
            </div>
          ))
        )}
      </RailFluidScope>
    </RailGroup>
  );
}
