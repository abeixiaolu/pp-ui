import type { ComponentPropsWithoutRef } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { paginationVariants, type PaginationSlot } from "./theme";

export interface PaginationProps extends Omit<ComponentPropsWithoutRef<"nav">, "onChange"> {
  /** Current 1-based page number. */
  page: number;
  /** Total number of pages. */
  totalPages: number;
  /** Callback fired when page changes. */
  onPageChange: (page: number) => void;
  /** Per-slot class name overrides. */
  classNames?: Partial<Record<PaginationSlot, string>>;
}

function getPageItems(page: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (page <= 3) {
    return [1, 2, 3, 4, "ellipsis", totalPages];
  }
  if (page >= totalPages - 2) {
    return [1, "ellipsis", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", totalPages];
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page, totalPages, onPageChange, className, classNames, ...props },
  ref
) {
  const styles = paginationVariants();
  const items = getPageItems(page, totalPages);

  return (
    <nav
      ref={ref}
      aria-label="Pagination"
      className={cn(styles.root(), classNames?.root, className)}
      {...props}
    >
      <ul className={cn(styles.list(), classNames?.list)}>
        <li>
          <button
            type="button"
            disabled={page <= 1}
            aria-label="Previous page"
            onClick={() => onPageChange(page - 1)}
            className={cn(styles.item(), classNames?.item)}
          >
            Prev
          </button>
        </li>
        {items.map((item, idx) =>
          item === "ellipsis" ? (
            <li
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className={cn(styles.ellipsis(), classNames?.ellipsis)}
            >
              ...
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                aria-current={item === page ? "page" : undefined}
                data-active={item === page ? "" : undefined}
                onClick={() => onPageChange(item)}
                className={cn(styles.item(), classNames?.item)}
              >
                {item}
              </button>
            </li>
          )
        )}
        <li>
          <button
            type="button"
            disabled={page >= totalPages}
            aria-label="Next page"
            onClick={() => onPageChange(page + 1)}
            className={cn(styles.item(), classNames?.item)}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
});
