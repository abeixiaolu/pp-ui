import { tv } from "../../lib/tv";

export type CardSlot = "root" | "header" | "title" | "description" | "content" | "footer";

export const cardVariants = tv({
  slots: {
    root: "rounded-pp-lg border border-pp-border-disable bg-pp-bg-container text-pp-text-main shadow-pp-sm",
    header: "flex flex-col gap-1.5 p-5 pb-3",
    title: "text-pp-title font-semibold text-pp-text-main",
    description: "text-pp-sm text-pp-text-assist",
    content: "p-5 pt-0",
    footer: "flex items-center justify-end gap-2 border-t border-pp-separate-line p-5 pt-4",
  },
});
