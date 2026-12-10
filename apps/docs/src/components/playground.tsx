import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useLocation } from "@tanstack/react-router";
import {
  Button,
  Kbd,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@palmpay/ui";
import { FluidHoverHighlight } from "@/components/fluid-hover-highlight";
import { useFluidHover } from "@/lib/use-fluid-hover";
import { ChevronDown, Shuffle } from "lucide-react";
import { isEditableTarget, useDocsSettings } from "@/lib/docs-settings";
import { useRightRailNode } from "@/lib/right-rail";

const COPY = {
  zh: { title: "实验室参数", shuffle: "随机组合", shuffled: "已随机组合" },
  en: { title: "Playground variant", shuffle: "Shuffle", shuffled: "Playground shuffled" },
} as const;

const ROW_SELECTOR = "[data-play-row]";

function usePlayCopy() {
  const { pathname } = useLocation();
  return COPY[pathname.startsWith("/en") ? "en" : "zh"];
}

export function PlayField({
  label,
  children,
  disabled = false,
}: {
  label: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <div
      data-play-row=""
      data-disabled={disabled ? "" : undefined}
      className="relative z-10 flex min-h-8 items-center justify-between gap-3 px-1.5 data-disabled:pointer-events-none data-disabled:opacity-40"
    >
      <span className="text-site-body text-(--ff-muted)">{label}</span>
      {children}
    </div>
  );
}

export function PlaySelect({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <PlayField label={label} disabled={disabled}>
      <span className="relative inline-flex h-7 items-center">
        <select
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-7 cursor-pointer appearance-none bg-transparent pr-5 pl-2 text-right text-site-body text-(--ff-fg) outline-none focus-visible:ring-1 focus-visible:ring-primary"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-0 size-3.5 text-(--ff-muted)" />
      </span>
    </PlayField>
  );
}

export function PlaySwitch({
  label,
  checked,
  onCheckedChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <PlayField label={label} disabled={disabled}>
      <Switch size="sm" aria-label={label} checked={checked} onCheckedChange={onCheckedChange} />
    </PlayField>
  );
}

export function PlaySection({ label }: { label: string }) {
  return (
    <div
      className="px-1.5 pt-2 pb-1 text-site-body text-(--ff-fg)"
      style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
    >
      {label}
    </div>
  );
}

export function PlayDivider() {
  return <div aria-hidden className="mx-1.5 my-2 h-px shrink-0 bg-(--ff-hairline)" />;
}

function useShuffleShortcut(onShuffle: () => void, toastLabel: string) {
  const { showToast } = useDocsSettings();
  const shuffleRef = useRef(onShuffle);

  useEffect(() => {
    shuffleRef.current = onShuffle;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "x" && e.key !== "X") return;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableTarget(e.target)) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.closest('[role="listbox"], [role="menu"], [role="dialog"]')) return;
      e.preventDefault();
      shuffleRef.current();
      showToast("X", toastLabel);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showToast, toastLabel]);
}

export function PlaygroundPanel({
  title,
  onShuffle,
  children,
}: {
  title?: string;
  onShuffle: () => void;
  children: ReactNode;
}) {
  const t = usePlayCopy();
  useShuffleShortcut(onShuffle, t.shuffled);

  const listRef = useRef<HTMLDivElement>(null);
  const hover = useFluidHover(listRef, {
    isItemDisabled: (el) => el.hasAttribute("data-disabled"),
  });
  const { registerItem } = hover;
  const registered = useRef<HTMLElement[]>([]);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const rows = [...list.querySelectorAll<HTMLElement>(ROW_SELECTOR)];
    const prev = registered.current;
    if (rows.length === prev.length && rows.every((el, i) => el === prev[i])) return;
    prev.forEach((_, i) => registerItem(i, null));
    rows.forEach((el, i) => registerItem(i, el));
    registered.current = rows;
  });

  useEffect(
    () => () => registered.current.forEach((_, i) => registerItem(i, null)),
    [registerItem]
  );

  return (
    <div className="flex flex-col select-none">
      <div className="flex h-8 items-center justify-between pl-2">
        <div
          className="text-site-caption text-(--ff-fg)"
          style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
        >
          {title ?? t.title}
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onShuffle}
                  aria-label={t.shuffle}
                  aria-keyshortcuts="X"
                  className="h-7 px-1.5 text-(--ff-muted)"
                />
              }
            >
              <span className="inline-flex items-center gap-1.5">
                <Kbd aria-hidden="true" className="pointer-coarse:hidden">
                  X
                </Kbd>
                <Shuffle className="size-3.5!" />
              </span>
            </TooltipTrigger>
            <TooltipContent>{t.shuffle}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <div aria-hidden className="mb-1 ml-2 mr-3 h-px shrink-0 bg-(--ff-hairline)" />
      <div ref={listRef} className="relative flex flex-col px-2">
        {children}
      </div>
    </div>
  );
}

const XL_QUERY = "(min-width: 1280px)";

function subscribeXl(onChange: () => void) {
  const mq = window.matchMedia(XL_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const noopSubscribe = () => () => {};

function useIsXl() {
  return useSyncExternalStore(
    subscribeXl,
    () => window.matchMedia(XL_QUERY).matches,
    () => false
  );
}

function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "0px 0px -20% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

export function PlaygroundLayout({
  preview,
  controls,
}: {
  preview: ReactNode;
  controls: ReactNode;
}) {
  const railNode = useRightRailNode();
  const { rightRailOpen } = useDocsSettings();
  const isXl = useIsXl();
  const [ref, inView] = useInView<HTMLDivElement>();
  const mounted = useHydrated();

  const inRail = mounted && isXl && rightRailOpen && railNode !== null;

  return (
    <div ref={ref} className="not-prose">
      {preview}
      {inRail &&
        createPortal(
          <div className="ff-collapse" data-open={inView ? "true" : "false"} inert={!inView}>
            <div>
              <div className="pt-8">{controls}</div>
            </div>
          </div>,
          railNode
        )}
      {mounted && !inRail && <div className="mt-3">{controls}</div>}
    </div>
  );
}
