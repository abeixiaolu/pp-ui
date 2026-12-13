"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { AnimatePresence, motion, useReducedMotion } from "../../lib/motion";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/springs";
import { useConfig } from "../config-provider";

// 勾与横线的路径（24×24 视图框）；半选优先于选中。
const GLYPH_PATH = {
  check: "M6 12L10 16L18 8",
  dash: "M7 12H17",
} as const;

type CheckboxSize = "sm" | "md" | "lg";

const CHECKBOX_BOX_SIZE: Record<CheckboxSize, string> = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
};

const CHECKBOX_GLYPH_SIZE: Record<CheckboxSize, number> = {
  sm: 14,
  md: 18,
  lg: 20,
};

function Checkbox({
  className,
  disabled: disabledProp,
  size: sizeProp,
  ...props
}: CheckboxPrimitive.Root.Props & { size?: CheckboxSize }) {
  const { size: configSize, disabled: configDisabled } = useConfig();
  const size: CheckboxSize = sizeProp ?? configSize;
  const disabled = disabledProp ?? configDisabled;
  const reduceMotion = useReducedMotion() ?? false;
  const enter = reduceMotion ? { duration: 0 } : spring.fast;
  const leave = reduceMotion ? { duration: 0 } : spring.fast.exit;

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      data-size={size}
      disabled={disabled}
      className={cn(
        "peer relative inline-block shrink-0 cursor-pointer rounded-sm border-[1.5px] border-subtle bg-transparent p-0 outline-none",
        CHECKBOX_BOX_SIZE[size],
        // Base UI 隐藏的表单 input 为 fixed 定位，每个都会单独成层；改为 absolute 避免大表格里图层暴涨。
        "[&+input]:absolute! [&+input]:inset-auto!",
        "transition-[border-color,box-shadow] duration-80",
        // 未选中：悬停方框或所在 Field 行时边框加深；选中后边框隐去，只靠勾表达状态，悬停时再浮现。
        "hover:not-data-checked:border-strong group-hover/field:not-data-checked:border-strong",
        "data-checked:border-transparent data-indeterminate:border-transparent",
        "hover:data-checked:border-strong group-hover/field:not-data-disabled:data-checked:border-strong",
        "aria-invalid:not-data-checked:border-error dark:aria-invalid:not-data-checked:border-error/50",
        "focus-visible:ring-3 focus-visible:ring-primary/50",
        "group-has-disabled/field:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        keepMounted
        data-slot="checkbox-indicator"
        render={(indicatorProps, state) => {
          const glyph = state.indeterminate ? "dash" : state.checked ? "check" : null;
          return (
            <span {...indicatorProps}>
              <svg
                aria-hidden
                width={CHECKBOX_GLYPH_SIZE[size]}
                height={CHECKBOX_GLYPH_SIZE[size]}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-default"
              >
                {/* 勾（或横线）以描线方式画出，取消时反向收回 */}
                <AnimatePresence initial={false}>
                  {glyph && (
                    <motion.path
                      key={glyph}
                      d={GLYPH_PATH[glyph]}
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1, transition: enter }}
                      exit={{ pathLength: 0, transition: leave }}
                    />
                  )}
                </AnimatePresence>
              </svg>
            </span>
          );
        }}
      />
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
