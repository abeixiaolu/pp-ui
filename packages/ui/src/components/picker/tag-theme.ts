import { tv } from "../../lib/tv";

export const tagTheme = tv({
  slots: {
    tag: "inline-flex max-w-full items-center gap-0.5 rounded-pp-xs bg-fill-normal font-normal text-main data-disabled:text-disable",
    tagLabel: "truncate",
    tagRemove: [
      "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-pp-xs text-assist outline-none",
      "transition-colors duration-100 ease-pp-standard",
      "hover:bg-fill-active hover:text-main active:bg-fill-active",
      "focus-visible:ring-2 focus-visible:ring-focus",
      "before:absolute before:-inset-0.5",
    ],
    tagOverflow:
      "inline-flex max-w-full items-center gap-0.5 rounded-pp-xs bg-fill-normal font-normal text-main data-disabled:text-disable",
  },
  variants: {
    size: {
      lg: {
        tag: "h-7 pl-2 pr-0.5 text-pp-sm",
        tagOverflow: "h-7 pl-2 pr-0.5 text-pp-sm",
        tagRemove: "size-6",
      },
      md: {
        tag: "h-6 pl-2 pr-0.5 text-pp-sm",
        tagOverflow: "h-6 pl-2 pr-0.5 text-pp-sm",
        tagRemove: "size-5",
      },
      sm: {
        tag: "h-5 pl-1.5 pr-0.5 text-pp-body-compact",
        tagOverflow: "h-5 pl-1.5 pr-0.5 text-pp-body-compact",
        tagRemove: "size-4",
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export type TagSizeVariantProps = {
  size?: "lg" | "md" | "sm";
  className?: string;
  class?: string;
};

export function tagVariants(props: TagSizeVariantProps = {}) {
  const { size, className, class: classProp } = props;
  return tagTheme({ size }).tag({ class: classProp ?? className });
}

export function tagRemoveVariants(props: TagSizeVariantProps = {}) {
  const { size, className, class: classProp } = props;
  return tagTheme({ size }).tagRemove({ class: classProp ?? className });
}
