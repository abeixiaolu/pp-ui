import { tv } from "../../lib/tv";

export const inputVariants = tv({
  base: [
    "group flex w-full min-w-0 cursor-text items-center border border-solid font-normal text-main outline-none",
    "transition-[color,background-color,border-color,box-shadow] duration-100 ease-pp-standard",
    "has-aria-invalid:border-error has-aria-invalid:hover:border-error has-aria-invalid:focus-within:border-error",
    "has-disabled:cursor-not-allowed has-disabled:text-disable",
    "data-readonly:cursor-default data-readonly:text-normal",
  ],
  variants: {
    variant: {
      outline: [
        "border-edge-normal bg-container hover:border-primary-hover",
        "focus-within:border-primary focus-within:hover:border-primary",
        "has-disabled:border-edge-normal has-disabled:bg-fill-disable has-disabled:hover:border-edge-normal",
        "data-readonly:border-edge-normal data-readonly:bg-fill-normal data-readonly:hover:border-edge-normal",
      ],
      filled: [
        "border-transparent bg-fill-normal hover:bg-fill-hover",
        "focus-within:border-primary focus-within:bg-container focus-within:hover:bg-container",
        "has-disabled:border-transparent has-disabled:bg-fill-disable has-disabled:hover:bg-fill-disable",
        "data-readonly:border-transparent data-readonly:bg-fill-normal data-readonly:hover:bg-fill-normal",
      ],
      borderless: [
        "border-transparent bg-transparent hover:bg-fill-hover/60",
        "focus-within:border-transparent focus-within:bg-transparent focus-within:hover:bg-transparent",
        "has-disabled:border-transparent has-disabled:bg-transparent has-disabled:hover:bg-transparent",
        "data-readonly:border-transparent data-readonly:bg-transparent data-readonly:hover:bg-transparent",
      ],
    },
    size: {
      lg: "h-12 gap-3 rounded-pp-md px-4 text-pp-lg",
      md: "h-10 gap-3 rounded-pp-sm px-3 text-pp-md",
      sm: "h-8 gap-2 rounded-pp-xs px-2 text-pp-sm",
    },
  },
  defaultVariants: {
    variant: "outline",
    size: "md",
  },
});
