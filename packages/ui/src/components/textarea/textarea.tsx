import type { ComponentPropsWithoutRef } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { textareaVariants, type TextareaVariants } from "./theme";

export interface TextareaProps
  extends Omit<ComponentPropsWithoutRef<"textarea">, "size">, TextareaVariants {
  /** Whether the textarea has a validation error. */
  invalid?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, size, resize, invalid, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(textareaVariants({ size, resize }), className)}
      {...props}
    />
  );
});
