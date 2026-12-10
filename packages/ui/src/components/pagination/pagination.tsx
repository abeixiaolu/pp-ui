import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import { useDensity, useLocale } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { paginationVariants, type PaginationSlot } from "./theme";

export type PaginationSize = "sm" | "md" | "lg";

export interface PaginationProps extends Omit<ComponentPropsWithoutRef<"nav">, "onChange"> {
  /**
   * Controlled 1-based current page number.
   * @zh 受控的当前页码（从 1 开始）。
   */
  page?: number;
  /**
   * Default 1-based page number when uncontrolled.
   * @zh 非受控模式下的默认页码（从 1 开始）。
   * @default 1
   */
  defaultPage?: number;
  /**
   * Total number of pages.
   * @zh 总页数。
   */
  totalPages: number;
  /**
   * Callback fired when the current page changes.
   * @zh 页码变更时的回调函数。
   */
  onPageChange?: (page: number) => void;
  /**
   * Size of the pagination items. Falls back to `useDensity()` when omitted.
   * @zh 分页控件尺寸；未传入时默认读取 `useDensity()`。
   */
  size?: PaginationSize;
  /**
   * Accessible label for the previous page button.
   * @zh 上一页按钮的无障碍标签。
   */
  prevLabel?: string;
  /**
   * Accessible label for the next page button.
   * @zh 下一页按钮的无障碍标签。
   */
  nextLabel?: string;
  /**
   * Per-slot class name overrides.
   * @zh 各子插槽的自定义类名。
   */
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
  {
    page: controlledPage,
    defaultPage = 1,
    totalPages,
    onPageChange,
    size,
    prevLabel,
    nextLabel,
    "aria-label": ariaLabel,
    className,
    classNames,
    ...props
  },
  ref
) {
  const density = useDensity();
  const locale = useLocale();
  const resolvedSize: PaginationSize = size ?? (density === "compact" ? "sm" : "md");

  const [uncontrolledPage, setUncontrolledPage] = useState(defaultPage);
  const currentPage = Math.max(1, Math.min(totalPages, controlledPage ?? uncontrolledPage));

  const styles = paginationVariants({ size: resolvedSize });
  const items = getPageItems(currentPage, totalPages);

  const resolvedAriaLabel = ariaLabel ?? locale.pagination.navigation;
  const resolvedPrevLabel = prevLabel ?? locale.pagination.previousPage;
  const resolvedNextLabel = nextLabel ?? locale.pagination.nextPage;

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (controlledPage === undefined) {
      setUncontrolledPage(clamped);
    }
    onPageChange?.(clamped);
  };

  return (
    <nav
      ref={ref}
      aria-label={resolvedAriaLabel}
      data-slot="pagination"
      data-size={resolvedSize}
      className={cn(styles.root(), classNames?.root, className)}
      {...props}
    >
      <ul data-slot="pagination-list" className={cn(styles.list(), classNames?.list)}>
        <li>
          <button
            type="button"
            data-slot="pagination-item"
            disabled={currentPage <= 1}
            aria-label={resolvedPrevLabel}
            onClick={() => handlePageChange(currentPage - 1)}
            className={cn(styles.item(), classNames?.item)}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="size-4"
            >
              <path
                d="M10 12L6 8L10 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </li>
        {items.map((item, idx) =>
          item === "ellipsis" ? (
            <li
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              data-slot="pagination-ellipsis"
              className={cn(styles.ellipsis(), classNames?.ellipsis)}
            >
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                data-slot="pagination-item"
                aria-current={item === currentPage ? "page" : undefined}
                data-active={item === currentPage ? "" : undefined}
                onClick={() => handlePageChange(item)}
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
            data-slot="pagination-item"
            disabled={currentPage >= totalPages}
            aria-label={resolvedNextLabel}
            onClick={() => handlePageChange(currentPage + 1)}
            className={cn(styles.item(), classNames?.item)}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="size-4"
            >
              <path
                d="M6 12L10 8L6 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </li>
      </ul>
    </nav>
  );
});

Pagination.displayName = "Pagination";
