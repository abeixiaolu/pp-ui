"use client";

import * as React from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cva } from "class-variance-authority";
import { AnimatePresence, motion, useReducedMotion } from "../../lib/motion";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/springs";
import { useConfig } from "../config-provider";

/** Visual form of the radio group. */
export type RadioGroupVariant = "default" | "button" | "card";
/** Control size: circle diameter for `default`, height for `button`. */
export type RadioGroupSize = "sm" | "md" | "lg";
/** Layout direction. `button` groups default to horizontal. */
export type RadioGroupOrientation = "vertical" | "horizontal";

/** One option rendered by `options`. `children` is ignored when `options` is provided. */
export interface RadioOption<Value = string> {
  value: Value;
  /** Primary text. */
  label: React.ReactNode;
  /** Secondary line under the label (used by the `card` variant). */
  description?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps<Value = string> extends Omit<
  RadioGroupPrimitive.Props<Value>,
  "className" | "children"
> {
  /** Additional CSS classes merged onto the root element. */
  className?: string;
  /**
   * Visual form. `default` paints a radio circle plus text, `button` is a segmented
   * button group, `card` is a selectable card with optional description.
   * @default "default"
   */
  variant?: RadioGroupVariant;
  /**
   * `default` circle ≈ 14 / 16 / 18px; `button` height ≈ 24 / 34 / 40px.
   * @default "md"
   */
  size?: RadioGroupSize;
  /**
   * Layout direction. Horizontal wraps, `button` groups default to horizontal.
   * @default "vertical"
   */
  orientation?: RadioGroupOrientation;
  /** Render options instead of children. When provided, children are ignored. */
  options?: ReadonlyArray<RadioOption<Value>>;
  children?: React.ReactNode;
}

export interface RadioGroupItemProps<Value = string> extends Omit<
  RadioPrimitive.Root.Props<Value>,
  "className"
> {
  /** Additional CSS classes merged onto the control element. */
  className?: string;
  /** Primary text. Passing this (or `description` / `children`) makes the whole row clickable. */
  label?: React.ReactNode;
  /** Secondary line under the label. */
  description?: React.ReactNode;
  children?: React.ReactNode;
}

interface RadioGroupContextValue {
  variant: RadioGroupVariant;
  size: RadioGroupSize;
  orientation: RadioGroupOrientation;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

/** Circle diameters: 14 / 16 / 18px. */
const CIRCLE_SIZE: Record<RadioGroupSize, string> = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-4.5",
};

/** Inner dot diameters scaled with the circle. */
const DOT_SIZE: Record<RadioGroupSize, string> = {
  sm: "size-1.5",
  md: "size-2",
  lg: "size-2.5",
};

const radioGroupVariants = cva("flex w-full", {
  variants: {
    variant: {
      default: "gap-3",
      button: "gap-0",
      card: "gap-3",
    },
    orientation: {
      vertical: "",
      horizontal: "",
    },
    size: {
      sm: "",
      md: "",
      lg: "",
    },
  },
  compoundVariants: [
    {
      variant: "button",
      orientation: "horizontal",
      class: "inline-flex w-fit flex-row flex-wrap items-stretch",
    },
    { variant: "button", orientation: "vertical", class: "flex w-full flex-col items-stretch" },
    { variant: "default", orientation: "vertical", class: "flex-col items-stretch" },
    { variant: "default", orientation: "horizontal", class: "flex-row flex-wrap items-start" },
    { variant: "card", orientation: "vertical", class: "flex-col items-stretch" },
    { variant: "card", orientation: "horizontal", class: "flex-row flex-wrap items-stretch" },
  ],
  defaultVariants: {
    variant: "default",
    orientation: "vertical",
    size: "md",
  },
});

/**
 * Shared control styles. `default` draws the circle itself; `button` / `card`
 * style the whole selectable surface. Size and orientation are applied via
 * compound variants so a single cva call covers every combination.
 */
const radioItemVariants = cva(
  "group/radio-item relative outline-none data-disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        default:
          "shrink-0 cursor-pointer rounded-full border border-default bg-transparent transition-[background-color,border-color,box-shadow] duration-fast motion-reduce:transition-none data-checked:border-primary data-checked:bg-primary focus-visible:border-focus focus-visible:ring-3 focus-visible:ring-primary/50 aria-invalid:border-error data-disabled:not-data-checked:border-default data-disabled:not-data-checked:bg-fill-quaternary",
        button:
          "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border border-default bg-transparent px-3 text-sm whitespace-nowrap text-default transition-[color,background-color,border-color,box-shadow] duration-fast motion-reduce:transition-none hover:not-data-checked:border-primary-hover data-checked:z-10 data-checked:border-primary data-checked:bg-primary-bg data-checked:text-primary focus-visible:z-10 focus-visible:border-focus focus-visible:ring-3 focus-visible:ring-primary/50 aria-invalid:border-error data-disabled:not-data-checked:border-default data-disabled:not-data-checked:bg-fill-quaternary data-disabled:not-data-checked:text-tertiary",
        card: "flex w-full cursor-pointer items-start gap-3 border border-default bg-transparent p-3 text-left transition-[color,background-color,border-color,box-shadow] duration-fast motion-reduce:transition-none hover:not-data-checked:border-primary-hover data-checked:border-primary data-checked:bg-primary-bg focus-visible:border-focus focus-visible:ring-3 focus-visible:ring-primary/50 aria-invalid:border-error data-disabled:not-data-checked:border-default data-disabled:not-data-checked:bg-fill-quaternary",
      },
      orientation: {
        vertical: "",
        horizontal: "",
      },
      size: {
        sm: "",
        md: "",
        lg: "",
      },
    },
    compoundVariants: [
      // default circle diameters
      { variant: "default", size: "sm", class: CIRCLE_SIZE.sm },
      { variant: "default", size: "md", class: CIRCLE_SIZE.md },
      { variant: "default", size: "lg", class: CIRCLE_SIZE.lg },
      // button heights
      { variant: "button", size: "sm", class: "h-control-sm" },
      { variant: "button", size: "md", class: "h-control-md" },
      { variant: "button", size: "lg", class: "h-control-lg" },
      // share borders between adjacent button segments
      {
        variant: "button",
        orientation: "horizontal",
        class:
          "-ml-px rounded-none first-of-type:ml-0 first-of-type:rounded-l-control last-of-type:rounded-r-control",
      },
      {
        variant: "button",
        orientation: "vertical",
        class:
          "-mt-px rounded-none first-of-type:mt-0 first-of-type:rounded-t-control last-of-type:rounded-b-control",
      },
      // card uses the multi-line container radius
      { variant: "card", class: "rounded-md" },
    ],
    defaultVariants: {
      variant: "default",
      orientation: "vertical",
      size: "md",
    },
  }
);

function RadioDot({ size, reduceMotion }: { size: RadioGroupSize; reduceMotion: boolean }) {
  const enter = reduceMotion ? { duration: 0 } : spring.fast;
  const leave = reduceMotion ? { duration: 0 } : spring.fast.exit;

  return (
    <RadioPrimitive.Indicator
      keepMounted
      data-slot="radio-group-indicator"
      className={cn("flex items-center justify-center", CIRCLE_SIZE[size])}
      render={(indicatorProps, state) => (
        <span {...indicatorProps}>
          <AnimatePresence initial={false}>
            {state.checked && (
              // 居中位移放在非 motion 外层，避免 Motion 接管 transform 抹掉 -translate
              <span
                key="dot"
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <motion.span
                  className={cn("bg-inverse block rounded-full", DOT_SIZE[size])}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.3, transition: leave }}
                  transition={enter}
                />
              </span>
            )}
          </AnimatePresence>
        </span>
      )}
    />
  );
}

function RadioGroup<Value = string>({
  className,
  variant = "default",
  size: sizeProp,
  orientation: orientationProp,
  options,
  children,
  disabled: disabledProp,
  readOnly: readOnlyProp = false,
  "aria-invalid": ariaInvalid,
  ...props
}: RadioGroupProps<Value>) {
  const { size: configSize, disabled: configDisabled } = useConfig();
  const size: RadioGroupSize = sizeProp ?? configSize;
  const disabled = disabledProp ?? configDisabled;
  const readOnly = readOnlyProp;
  const invalid = ariaInvalid === true || ariaInvalid === "true";
  // `button` starts horizontal unless the caller explicitly picks a direction.
  const orientation: RadioGroupOrientation =
    orientationProp ?? (variant === "button" ? "horizontal" : "vertical");

  const resolvedChildren = options
    ? options.map((option) => (
        <RadioGroupItem
          key={String(option.value)}
          value={option.value}
          label={option.label}
          description={option.description}
          disabled={option.disabled}
        />
      ))
    : children;

  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      data-variant={variant}
      data-size={size}
      data-orientation={orientation}
      data-disabled={disabled ? "" : undefined}
      data-readonly={readOnly ? "" : undefined}
      aria-orientation={orientation}
      aria-invalid={ariaInvalid}
      disabled={disabled}
      readOnly={readOnly}
      className={cn(radioGroupVariants({ variant, orientation, size }), className)}
      {...props}
    >
      <RadioGroupContext.Provider
        value={{ variant, size, orientation, disabled, readOnly, invalid }}
      >
        {resolvedChildren}
      </RadioGroupContext.Provider>
    </RadioGroupPrimitive>
  );
}

function RadioGroupItem<Value = string>({
  className,
  label,
  description,
  children,
  disabled: disabledProp,
  readOnly: readOnlyProp,
  "aria-invalid": ariaInvalidProp,
  ...props
}: RadioGroupItemProps<Value>) {
  const group = React.useContext(RadioGroupContext);
  const reduceMotion = useReducedMotion() ?? false;

  const variant = group?.variant ?? "default";
  const size = group?.size ?? "md";
  const orientation = group?.orientation ?? "vertical";
  // The group wins: a disabled/read-only group disables every item.
  const disabled = group?.disabled ? true : (disabledProp ?? false);
  const readOnly = group?.readOnly ? true : (readOnlyProp ?? false);
  const invalid =
    ariaInvalidProp === true || ariaInvalidProp === "true"
      ? true
      : ariaInvalidProp === false || ariaInvalidProp === "false"
        ? false
        : (group?.invalid ?? false);

  const hasContent = label !== undefined || description !== undefined || children !== undefined;

  const ariaInvalidValue = invalid ? true : undefined;

  // No label/description/children: only the circle. Keeps the existing
  // `<RadioGroupItem value="x" id="x" /> + <Label htmlFor="x" />` composition.
  if (!hasContent) {
    return (
      <RadioPrimitive.Root
        data-slot="radio-group-item"
        data-variant="default"
        data-size={size}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={ariaInvalidValue}
        className={cn(radioItemVariants({ variant: "default", orientation, size }), className)}
        {...props}
      >
        <RadioDot size={size} reduceMotion={reduceMotion} />
      </RadioPrimitive.Root>
    );
  }

  if (variant === "button") {
    return (
      <RadioPrimitive.Root
        data-slot="radio-group-item"
        data-variant="button"
        data-size={size}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={ariaInvalidValue}
        className={cn(radioItemVariants({ variant, orientation, size }), className)}
        {...props}
      >
        <ContentBlock label={label} description={description} disabled={disabled} variant={variant}>
          {children}
        </ContentBlock>
      </RadioPrimitive.Root>
    );
  }

  if (variant === "card") {
    return (
      <RadioPrimitive.Root
        data-slot="radio-group-item"
        data-variant="card"
        data-size={size}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={ariaInvalidValue}
        className={cn(radioItemVariants({ variant, orientation, size }), className)}
        {...props}
      >
        <span
          data-slot="radio-group-card-circle"
          className={cn(
            "relative mt-0.5 flex shrink-0 items-center justify-center rounded-full border border-default bg-transparent transition-[background-color,border-color] duration-fast motion-reduce:transition-none",
            "group-data-checked/radio-item:border-primary group-data-checked/radio-item:bg-primary",
            "group-aria-invalid/radio-item:border-error",
            CIRCLE_SIZE[size]
          )}
        >
          <RadioDot size={size} reduceMotion={reduceMotion} />
        </span>
        <ContentBlock label={label} description={description} disabled={disabled} variant={variant}>
          {children}
        </ContentBlock>
      </RadioPrimitive.Root>
    );
  }

  // `default` with content: circle + text row, whole row clickable via the label.
  return (
    <label
      data-slot="radio-group-item-row"
      className={cn("flex cursor-pointer items-start gap-2", disabled && "cursor-not-allowed")}
    >
      <RadioPrimitive.Root
        data-slot="radio-group-item"
        data-variant="default"
        data-size={size}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={ariaInvalidValue}
        className={cn(
          radioItemVariants({ variant: "default", orientation, size }),
          "mt-0.5",
          className
        )}
        {...props}
      >
        <RadioDot size={size} reduceMotion={reduceMotion} />
      </RadioPrimitive.Root>
      <ContentBlock label={label} description={description} disabled={disabled} variant={variant}>
        {children}
      </ContentBlock>
    </label>
  );
}

function ContentBlock({
  label,
  description,
  disabled,
  variant,
  children,
}: {
  label?: React.ReactNode;
  description?: React.ReactNode;
  disabled: boolean;
  variant: RadioGroupVariant;
  children?: React.ReactNode;
}) {
  const titleClass =
    variant === "card"
      ? cn("text-sm font-medium", disabled ? "text-tertiary" : "text-default")
      : variant === "button"
        ? "text-sm font-medium"
        : cn("text-sm", disabled ? "text-tertiary" : "text-default");

  return (
    <span className="flex min-w-0 flex-1 flex-col gap-1">
      {label !== undefined && <span className={titleClass}>{label}</span>}
      {description !== undefined && <span className="text-xs text-tertiary">{description}</span>}
      {children}
    </span>
  );
}

export { RadioGroup, RadioGroupItem };
