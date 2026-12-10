import { tv } from "../../lib/tv";

export const stepsVariants = tv({
  base: "m-0 flex max-w-full list-none p-0",
  variants: {
    orientation: {
      horizontal: "w-full items-start gap-3 overflow-x-auto",
      vertical: "w-60 flex-col",
    },
  },
  defaultVariants: { orientation: "horizontal" },
});

export const stepIconVariants = tv({
  base: "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-pp-md font-medium tabular-nums",
  variants: {
    status: {
      inProgress: "bg-primary text-on-primary",
      notStarted: "bg-fill-normal text-normal",
      incomplete: "bg-fill-normal text-assist",
      completed: "bg-step-completed text-primary",
      error: "bg-error text-on-status",
    },
    numberColor: {
      primary: "text-primary",
      main: "text-main",
      normal: "text-normal",
      assist: "text-assist",
      onPrimary: "text-on-primary",
      error: "text-error",
      success: "text-success",
      warning: "text-warning",
    },
  },
});

export const stepLabelVariants = tv({
  base: "inline-flex shrink-0 items-center whitespace-nowrap rounded-pp-xs px-2 text-pp-sm font-normal text-on-status",
  variants: {
    status: {
      inProgress: "bg-warning",
      completed: "bg-success",
      notStarted: "bg-fill-active",
      error: "bg-error",
    },
  },
});
