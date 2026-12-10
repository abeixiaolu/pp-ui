import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Locale } from "../../config/locales";
import { spring } from "../../lib/springs";
import type { SelectOption, SelectSize } from "./types";
import { selectTagRemoveVariants, selectTagVariants } from "./variants";

function CloseSmallIcon({ size }: { size: SelectSize }) {
  const px = size === "sm" ? 10 : 12;
  return (
    <svg width={px} height={px} viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M3 3L9 9M9 3L3 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function SelectTags({
  tags,
  overflowCount,
  overflowContent,
  size,
  disabled,
  locale,
  slotPrefix = "select",
  onRemoveTag,
}: {
  tags: readonly SelectOption[];
  overflowCount: number;
  overflowContent?: ReactNode;
  size: SelectSize;
  disabled: boolean;
  locale: Locale;
  slotPrefix?: string;
  onRemoveTag: (value: string) => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false} mode="popLayout">
      {tags.map((opt) => (
        <motion.span
          key={opt.value}
          layout={!reduceMotion}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={
            reduceMotion
              ? { opacity: 0, transition: { duration: 0.06 } }
              : {
                  opacity: 0,
                  scale: 0.9,
                  pointerEvents: "none",
                  transition: spring.fast.exit,
                }
          }
          transition={reduceMotion ? { duration: 0.08 } : spring.fast}
          style={{ originX: 0 }}
          className="inline-flex max-w-full shrink-0"
        >
          <span
            data-slot={`${slotPrefix}-tag`}
            data-disabled={disabled ? "" : undefined}
            className={selectTagVariants({ size })}
          >
            <span className="truncate">{opt.label}</span>
            {!disabled ? (
              <button
                type="button"
                aria-label={`${locale.select.remove} ${opt.label}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onRemoveTag(opt.value);
                }}
                className={selectTagRemoveVariants({ size })}
              >
                <CloseSmallIcon size={size} />
              </button>
            ) : null}
          </span>
        </motion.span>
      ))}
      {overflowCount > 0 ? (
        <motion.span
          key="select-tag-overflow"
          layout={!reduceMotion}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={
            reduceMotion
              ? { opacity: 0, transition: { duration: 0.06 } }
              : {
                  opacity: 0,
                  scale: 0.9,
                  pointerEvents: "none",
                  transition: spring.fast.exit,
                }
          }
          transition={reduceMotion ? { duration: 0.08 } : spring.fast}
          style={{ originX: 0 }}
          className="inline-flex max-w-full shrink-0"
        >
          <span
            data-slot={`${slotPrefix}-tag-overflow`}
            data-disabled={disabled ? "" : undefined}
            className={selectTagVariants({ size })}
          >
            {overflowContent ?? `+${overflowCount}`}
          </span>
        </motion.span>
      ) : null}
    </AnimatePresence>
  );
}
