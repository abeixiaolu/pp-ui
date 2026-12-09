"use client";

// 单选。控件占位 20，圆环外径 16、描边 1，选中圆心 8。文字 14/22，与圆环间距 4。
// 未选中描边走普通描边，悬停改主色；选中圆环和圆心都走主色。
// 禁用未选中换成普通填充，选中禁用换成主色浅底。

import { forwardRef, type ReactNode } from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import type { RadioRootProps } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import type { RadioGroupProps as RadioGroupPrimitiveProps } from "@base-ui/react/radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const radioControlVariants = cva(
  [
    "group relative inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none",
    "before:pointer-events-none before:absolute before:inset-0.5 before:rounded-full before:border before:border-solid before:border-edge-normal before:bg-container before:content-['']",
    "before:transition-colors before:duration-100 before:ease-pp-standard",
    "hover:before:border-primary",
    "data-checked:before:border-primary",
    "aria-disabled:cursor-not-allowed aria-disabled:before:border-edge-normal aria-disabled:before:bg-fill-normal aria-disabled:hover:before:border-edge-normal",
    "aria-disabled:data-checked:before:border-primary-bg aria-disabled:data-checked:before:bg-container aria-disabled:data-checked:hover:before:border-primary-bg",
  ],
  {
    variants: {
      focusRing: {
        true: "focus-visible:ring-2 focus-visible:ring-[color:var(--pp-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-container",
        false: "",
      },
    },
    defaultVariants: {
      focusRing: true,
    },
  }
);

const radioGroupVariants = cva("flex", {
  variants: {
    orientation: {
      horizontal: "flex-row flex-wrap items-center",
      vertical: "flex-col items-start",
    },
    gap: {
      "24": "",
      "40": "",
    },
  },
  compoundVariants: [
    { orientation: "horizontal", gap: "24", className: "gap-x-6 gap-y-3" },
    { orientation: "horizontal", gap: "40", className: "gap-x-10 gap-y-3" },
    { orientation: "vertical", className: "gap-3" },
  ],
  defaultVariants: {
    orientation: "horizontal",
    gap: "24",
  },
});

const radioCardVariants = cva(
  [
    "flex w-full cursor-pointer items-center gap-3 rounded-pp-md border border-solid border-edge-normal bg-container px-4 py-3 text-left text-[14px] leading-[22px] font-normal text-main outline-none",
    "transition-colors duration-100 ease-pp-standard",
    "hover:border-primary",
    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[color:var(--pp-focus-ring)] has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-container",
    "has-[[aria-disabled=true]]:cursor-not-allowed has-[[aria-disabled=true]]:border-edge-normal has-[[aria-disabled=true]]:bg-fill-disable has-[[aria-disabled=true]]:text-disable has-[[aria-disabled=true]]:hover:border-edge-normal",
  ],
  {
    variants: {
      tone: {
        neutral:
          "has-[[data-checked]:not([aria-disabled=true])]:border-primary has-[[data-checked]:not([aria-disabled=true])]:bg-fill-normal",
        tint: "has-[[data-checked]:not([aria-disabled=true])]:border-primary has-[[data-checked]:not([aria-disabled=true])]:bg-primary-bg",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
);

export type RadioGroupOrientation = NonNullable<
  VariantProps<typeof radioGroupVariants>["orientation"]
>;

export type RadioGroupGap = NonNullable<VariantProps<typeof radioGroupVariants>["gap"]>;

export type RadioCardTone = NonNullable<VariantProps<typeof radioCardVariants>["tone"]>;

type RadioControlProps = Omit<RadioRootProps, "className"> & {
  className?: string;
  focusRing?: boolean;
};

const RadioControl = forwardRef<HTMLElement, RadioControlProps>(
  ({ className, focusRing = true, onFocus, ...rest }, ref) => (
    <RadioPrimitive.Root
      ref={ref}
      className={cn(radioControlVariants({ focusRing }), className)}
      onFocus={(event) => {
        onFocus?.(event);
        // 方向键会同步移动焦点，而 Base UI 的 touched 要等下一次渲染才生效。
        // 延后到本轮事件结束再点击，避免被同一次按键处理盖掉。
        if (event.defaultPrevented) return;
        const target = event.currentTarget;
        if (!(target instanceof HTMLElement)) return;
        if (target.getAttribute("aria-checked") === "true") return;
        if (target.getAttribute("aria-disabled") === "true") return;
        queueMicrotask(() => {
          if (!target.isConnected) return;
          if (target.getAttribute("aria-checked") === "true") return;
          if (target.getAttribute("aria-disabled") === "true") return;
          target.click();
        });
      }}
      {...rest}
    >
      {/* 圆环是绝对定位的 ::before，会盖住文档流里的圆心，所以把圆心抬到上面 */}
      <RadioPrimitive.Indicator className="relative z-[1] size-2 rounded-full bg-primary group-aria-disabled:bg-primary-bg" />
    </RadioPrimitive.Root>
  )
);

RadioControl.displayName = "RadioControl";

export interface RadioProps extends Omit<RadioRootProps, "className"> {
  /**
   * Additional CSS classes merged onto the label row, or the control when there is no label.
   * @zh 有文案时合并到整行，无文案时合并到圆形控件。
   */
  className?: string;
  /**
   * Label rendered beside the indicator.
   * @zh 圆形控件右侧的文案。不传时只渲染圆形控件。
   */
  children?: ReactNode;
  /**
   * Value submitted when this option is selected. Must be unique within the group.
   * @zh 选中该项时提交的值，同一组内必须唯一。
   */
  value: RadioRootProps["value"];
}

const Radio = forwardRef<HTMLElement, RadioProps>(({ className, children, ...rest }, ref) => {
  if (children == null || children === false) {
    return <RadioControl ref={ref} className={className} {...rest} />;
  }

  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 text-[14px] leading-[22px] font-normal text-main",
        "has-[[aria-disabled=true]]:cursor-not-allowed has-[[aria-disabled=true]]:text-disable",
        className
      )}
    >
      <RadioControl ref={ref} {...rest} />
      <span>{children}</span>
    </label>
  );
});

Radio.displayName = "Radio";

export interface RadioGroupProps extends Omit<RadioGroupPrimitiveProps, "className"> {
  /**
   * Additional CSS classes merged onto the group element.
   * @zh 合并到单选组根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Controlled selected value.
   * @zh 当前选中的值。传入后由外部控制选中项。
   */
  value?: RadioGroupPrimitiveProps["value"];
  /**
   * Initially selected value for an uncontrolled group.
   * @zh 非受控时的初始选中值。
   */
  defaultValue?: RadioGroupPrimitiveProps["defaultValue"];
  /**
   * Called with the next value after a different option is selected.
   * @zh 选中项变化时回调，参数为新的值。
   */
  onValueChange?: RadioGroupPrimitiveProps["onValueChange"];
  /**
   * Form field name shared by the options.
   * @zh 提交表单时使用的字段名。
   */
  name?: RadioGroupPrimitiveProps["name"];
  /**
   * Layout direction. Vertical groups always use a 12px row gap.
   * @zh 排列方向。纵向时选项间距固定为 12。
   * @default "horizontal"
   */
  orientation?: RadioGroupOrientation;
  /**
   * Horizontal gap between options. `24` is the default, `40` is the loose group.
   * @zh 横向选项间距。`24` 为默认，`40` 为宽松组合。纵向排列不使用该值。
   * @default "24"
   */
  gap?: RadioGroupGap;
}

const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, orientation = "horizontal", gap = "24", ...rest }, ref) => (
    <RadioGroupPrimitive
      ref={ref}
      data-orientation={orientation}
      data-gap={gap}
      aria-orientation={orientation}
      className={cn(radioGroupVariants({ orientation, gap }), className)}
      {...rest}
    />
  )
);

RadioGroup.displayName = "RadioGroup";

export interface RadioCardProps extends Omit<RadioRootProps, "className" | "children" | "title"> {
  /**
   * Additional CSS classes merged onto the card.
   * @zh 合并到账户卡根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * 40px mark shown after the indicator, such as a bank or wallet logo.
   * @zh 圆形控件右侧的 40px 标识，例如银行或钱包 Logo。
   */
  icon?: ReactNode;
  /**
   * Primary line, usually the institution or account name.
   * @zh 第一行主文案，通常是机构名或账户名。
   */
  title: ReactNode;
  /**
   * Medium-weight text beside the title, usually a masked account number.
   * @zh 主文案右侧的中等字重文字，通常是掩码账号。
   */
  meta?: ReactNode;
  /**
   * Bold second line, such as the account holder.
   * @zh 第二行加粗文案，例如持卡人姓名。
   */
  description?: ReactNode;
  /**
   * Selected surface. `neutral` uses the normal fill; `tint` uses the primary tint.
   * @zh 选中底色。`neutral` 为普通填充，`tint` 为主色浅底。
   * @default "neutral"
   */
  tone?: RadioCardTone;
  /**
   * Value submitted when this card is selected. Must be unique within the group.
   * @zh 选中该卡片时提交的值，同一组内必须唯一。
   */
  value: RadioRootProps["value"];
}

const RadioCard = forwardRef<HTMLElement, RadioCardProps>(
  ({ className, icon, title, meta, description, tone = "neutral", ...rest }, ref) => (
    <label className={cn(radioCardVariants({ tone }), className)}>
      <RadioControl ref={ref} focusRing={false} {...rest} />
      <span className="flex min-w-0 flex-1 items-center gap-2">
        {icon ? (
          <span aria-hidden className="inline-flex size-10 shrink-0 items-center justify-center">
            {icon}
          </span>
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex flex-wrap items-center gap-x-2">
            <span>{title}</span>
            {meta ? <span className="font-medium">{meta}</span> : null}
          </span>
          {description ? <span className="font-bold">{description}</span> : null}
        </span>
      </span>
    </label>
  )
);

RadioCard.displayName = "RadioCard";

export {
  Radio,
  RadioGroup,
  RadioCard,
  radioControlVariants,
  radioGroupVariants,
  radioCardVariants,
};
