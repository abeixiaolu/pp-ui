import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { KbdGroup } from "../kbd";
import { Tabs, TabsList, TabsTrigger } from "../tabs";
import { useCommandMenuContext } from "./context";
import type { CommandMenuFooterProps, CommandMenuHint } from "./types";

const DEFAULT_FOOTER_HINTS: readonly CommandMenuHint[] = [
  { label: "Select", keys: ["↑", "↓"] },
  { label: "Close", keys: "Esc" },
];

export interface CommandMenuTab {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
}

export interface CommandMenuTabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  tabs: readonly CommandMenuTab[];
  value: string;
  onValueChange: (value: string) => void;
  children?: ReactNode;
}

export const CommandMenuTabs = forwardRef<HTMLDivElement, CommandMenuTabsProps>(
  ({ tabs, value, onValueChange, className, children, onMouseDown, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="command-menu-tabs"
      className={cn("flex shrink-0 items-center gap-2 px-2.5 pb-2", className)}
      {...props}
    >
      <div
        className="flex min-w-0 flex-1 items-center"
        onMouseDown={(event) => {
          event.preventDefault();
          onMouseDown?.(event);
        }}
      >
        <Tabs
          value={value}
          onValueChange={onValueChange}
          size="sm"
          variant="pill"
          className="min-w-0"
          aria-label="Filter results"
        >
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} icon={tab.icon}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      {children ? <div className="ml-auto flex shrink-0 items-center">{children}</div> : null}
    </div>
  )
);

CommandMenuTabs.displayName = "CommandMenuTabs";

export interface CommandMenuShortcutProps extends HTMLAttributes<HTMLSpanElement> {
  keys: string | readonly string[];
}

export const CommandMenuShortcut = forwardRef<HTMLSpanElement, CommandMenuShortcutProps>(
  ({ keys, className, ...props }, ref) => (
    <KbdGroup
      ref={ref}
      keys={keys}
      variant="subtle"
      size="sm"
      data-slot="command-menu-shortcut"
      className={cn(
        "ml-auto align-middle [&_[data-slot=kbd]]:rounded-[2px] [&_[data-slot=kbd]]:font-mono",
        className
      )}
      {...props}
    />
  )
);

CommandMenuShortcut.displayName = "CommandMenuShortcut";

export const CommandMenuFooter = forwardRef<HTMLDivElement, CommandMenuFooterProps>(
  ({ className, hints, action, children, ...props }, ref) => {
    const ctx = useCommandMenuContext();
    const resolvedHints = hints ?? DEFAULT_FOOTER_HINTS;
    const resolvedAction = action === undefined ? ctx.activeAction : action;

    return (
      <div
        ref={ref}
        data-slot="command-menu-footer"
        className={cn(
          "flex h-10 shrink-0 items-center gap-4 overflow-hidden px-4 text-pp-body-compact text-assist",
          className
        )}
        {...props}
      >
        {children ?? (
          <>
            {resolvedHints.map((hint) => (
              <span key={hint.label} className="flex shrink-0 items-center gap-1.5">
                <span>{hint.label}</span>
                <CommandMenuShortcut keys={hint.keys} className="ml-0" />
              </span>
            ))}
            {resolvedAction ? (
              <span
                data-slot="command-menu-footer-action"
                className="ml-auto flex min-w-0 items-center gap-1.5 text-main"
              >
                <span className="truncate">{resolvedAction}</span>
                <CommandMenuShortcut keys="↵" className="ml-0" />
              </span>
            ) : null}
          </>
        )}
      </div>
    );
  }
);

CommandMenuFooter.displayName = "CommandMenuFooter";
