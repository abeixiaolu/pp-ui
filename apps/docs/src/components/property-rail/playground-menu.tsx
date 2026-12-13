"use client";

import { useState, type ReactNode } from "react";
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@palmpay/ui";
import { SettingsIcon } from "@palmpay/icons";

/**
 * Demo 卡片角落的「铅笔」弹出菜单：复用同一份 PlaygroundPanel 内容。
 */
export function PlaygroundMenu({
  children,
  label = "Playground",
  side = "top",
}: {
  children: ReactNode;
  label?: string;
  side?: "top" | "bottom";
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={label}
                  aria-haspopup="dialog"
                  aria-expanded={open}
                  className="size-7 rounded-[min(var(--ff-radius),8px)] [&_svg]:size-3.5"
                />
              }
            />
          }
        >
          <SettingsIcon />
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
      <PopoverContent
        side={side}
        align="end"
        sideOffset={6}
        className={cn(
          "w-[300px] max-h-[min(70vh,480px)] overflow-y-auto p-2",
          "bg-elevated shadow-popover"
        )}
      >
        <div role="dialog" aria-label={label} className="min-w-0">
          {children}
        </div>
      </PopoverContent>
    </Popover>
  );
}
