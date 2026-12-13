"use client";

import { cn } from "../../lib/cn";

import { IconSlot } from "../../config/icon-context";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <IconSlot
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
      name="spinner"
    />
  );
}

export { Spinner };
