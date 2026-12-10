import { tv, type VariantProps } from "../../lib/tv";

export const textareaVariants = tv({
  base: [
    "w-full min-w-0 border border-solid font-normal text-main outline-none caret-primary placeholder:text-assist pointer-coarse:text-[16px]",
    "transition-[color,background-color,border-color,box-shadow] duration-100 ease-pp-standard",
    "aria-invalid:border-error aria-invalid:hover:border-error aria-invalid:focus:border-error",
    "disabled:cursor-not-allowed disabled:text-disable disabled:placeholder:text-disable",
    "data-readonly:cursor-default data-readonly:text-normal data-readonly:placeholder:text-assist",
  ],
  variants: {
    variant: {
      outline: [
        "border-edge-normal bg-container hover:border-primary-hover",
        "focus:border-primary focus:hover:border-primary",
        "disabled:border-edge-normal disabled:bg-fill-disable disabled:hover:border-edge-normal",
        "data-readonly:border-edge-normal data-readonly:bg-fill-normal data-readonly:hover:border-edge-normal",
      ],
      filled: [
        "border-transparent bg-fill-normal hover:bg-fill-hover",
        "focus:border-primary focus:bg-container focus:hover:bg-container",
        "disabled:border-transparent disabled:bg-fill-disable disabled:hover:bg-fill-disable",
        "data-readonly:border-transparent data-readonly:bg-fill-normal data-readonly:hover:bg-fill-normal",
      ],
      borderless: [
        "border-transparent bg-transparent hover:bg-fill-hover/60",
        "focus:border-transparent focus:bg-transparent focus:hover:bg-transparent",
        "disabled:border-transparent disabled:bg-transparent disabled:hover:bg-transparent",
        "data-readonly:border-transparent data-readonly:bg-transparent data-readonly:hover:bg-transparent",
      ],
    },
    size: {
      lg: "min-h-32 rounded-pp-md px-4 py-2.5 text-pp-lg",
      md: "min-h-24 rounded-pp-sm px-3 py-2 text-pp-md",
      sm: "min-h-18 rounded-pp-xs px-2 py-1.5 text-pp-sm",
    },
    resize: {
      none: "resize-none",
      vertical: "resize-y",
      both: "resize",
    },
    autoResize: {
      true: "field-sizing-content",
      false: "",
    },
  },
  compoundVariants: [
    { autoResize: true, size: "sm", class: "max-h-52" },
    { autoResize: true, size: "md", class: "max-h-60" },
    { autoResize: true, size: "lg", class: "max-h-72" },
  ],
  defaultVariants: {
    variant: "outline",
    size: "md",
    resize: "none",
    autoResize: false,
  },
});

export type TextareaVariants = VariantProps<typeof textareaVariants>;
