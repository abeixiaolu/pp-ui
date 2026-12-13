"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

import { Separator } from "../separator";

// 结构对齐 antd Space.Compact：
// - 相邻按钮用 -1px 负外边距互相压住一条边框，四边各自保留边框，不再 border-l-0 / border-t-0；
// - 层级随交互状态升高（hover > focus/active > 常态 > disabled），变色的边框才会盖住邻居；
// - 实心按钮边框透明，相邻两个实心按钮之间用 follow 按钮的右/下边框补一条 --color-primary-hover 分隔线。
// 实心按钮靠 class 里的 bg-primary 识别：Button 没有暴露 variant 的 data 属性，本次不改 Button。
// 注意：类名必须是字面量，Tailwind 扫描的是构建产物，运行时拼接的类名不会生成样式。
const buttonGroupVariants = cva(
  "has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-md flex w-fit items-stretch [&>*]:relative [&>*]:z-10 [&>*:hover]:z-40 [&>*:focus-visible]:z-30 [&>*:active]:z-30 [&>*:disabled]:z-0! [&>*[aria-disabled=true]]:z-0! [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          "[&>[data-slot]:not([data-slot=button-group]):not([data-slot=button-group-separator])]:rounded-r-none [&>[data-slot]~[data-slot]]:rounded-l-none [&>[data-slot=button-group]]:rounded-md! [&>[data-slot]:not([data-slot=button-group]):not([data-slot=button-group-separator]):not(:has(~[data-slot]:not([data-slot=button-group-separator])))]:rounded-r-md! [&>*:not(:first-child):not([data-slot=button-group]):not([data-slot=button-group-separator])]:-ml-px [&>button[data-slot=button][class~=bg-primary]:not(:disabled):not(:focus-visible):has(+button[data-slot=button][class~=bg-primary]:not(:disabled))]:border-r-primary-hover",
        vertical:
          "flex-col [&>[data-slot]:not([data-slot=button-group]):not([data-slot=button-group-separator])]:rounded-b-none [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot=button-group]]:rounded-md! [&>[data-slot]:not([data-slot=button-group]):not([data-slot=button-group-separator]):not(:has(~[data-slot]:not([data-slot=button-group-separator])))]:rounded-b-md! [&>*:not(:first-child):not([data-slot=button-group]):not([data-slot=button-group-separator])]:-mt-px [&>button[data-slot=button][class~=bg-primary]:not(:disabled):not(:focus-visible):has(+button[data-slot=button][class~=bg-primary]:not(:disabled))]:border-b-primary-hover",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
);

function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  );
}

function ButtonGroupText({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "bg-fill-tertiary text-default gap-2 rounded-md border px-2.5 text-sm font-normal [&_svg:not([class*='size-'])]:size-4 flex items-center [&_svg]:pointer-events-none",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "button-group-text",
    },
  });
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        // 1px 的线压在相邻项的一条边框上：纵向向左错开、横向向上错开，重叠后仍是 1px；
        // 需要高于组内常态层级（组内 * 为 z-10），否则会被后一个按钮的边框盖住
        "bg-fill-tertiary relative z-20! self-stretch data-vertical:-ml-px data-horizontal:-mt-px",
        className
      )}
      {...props}
    />
  );
}

export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants };
