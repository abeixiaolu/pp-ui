"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { mergeRefs } from "../../lib/merge-refs";
import { useFluidHover, useRegisterFluidHoverItem } from "../../primitives/useFluidHover";
import { FluidHoverHighlight } from "../../primitives/fluid-hover-highlight";

type TableHoverContextValue = {
  registerItem: ReturnType<typeof useFluidHover>["registerItem"];
};

const TableHoverContext = React.createContext<TableHoverContextValue | null>(null);

type TableBodyIndexContextValue = {
  claimIndex: () => number;
  /** TableBody 每轮渲染递增；行据此在列表变更后按 DOM 顺序重新领取下标 */
  generation: number;
};

const TableBodyIndexContext = React.createContext<TableBodyIndexContextValue | null>(null);

function Table({ className, ...props }: React.ComponentProps<"table">) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const hover = useFluidHover(containerRef, { followScroll: true });
  const hoverCtx = React.useMemo(
    () => ({ registerItem: hover.registerItem }),
    [hover.registerItem]
  );

  return (
    <TableHoverContext.Provider value={hoverCtx}>
      <div
        data-slot="table-container"
        ref={containerRef}
        className="relative w-full overflow-x-auto"
        onMouseEnter={hover.handlers.onMouseEnter}
        onMouseMove={hover.handlers.onMouseMove}
        onMouseLeave={hover.handlers.onMouseLeave}
        onClick={hover.handlers.onClick}
      >
        <FluidHoverHighlight hover={hover} className="z-0 rounded-md" />
        <table
          data-slot="table"
          className={cn("relative z-[1] w-full caption-bottom text-sm", className)}
          {...props}
        />
      </div>
    </TableHoverContext.Provider>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b", className)} {...props} />;
}

function TableBody({ className, children, ...props }: React.ComponentProps<"tbody">) {
  const seq = React.useRef(0);
  const generationRef = React.useRef(0);
  const claimIndex = React.useCallback(() => seq.current++, []);
  // 每轮 TableBody 渲染开启新一代编号，行按本次 DOM 顺序重新 claim
  generationRef.current += 1;
  seq.current = 0;
  const generation = generationRef.current;
  const indexCtx = React.useRef<TableBodyIndexContextValue>({ claimIndex, generation });
  indexCtx.current.claimIndex = claimIndex;
  indexCtx.current.generation = generation;

  return (
    <TableBodyIndexContext.Provider value={indexCtx.current}>
      <tbody
        data-slot="table-body"
        className={cn("[&_tr:last-child]:border-0", className)}
        {...props}
      >
        {children}
      </tbody>
    </TableBodyIndexContext.Provider>
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("bg-fill-tertiary/50 border-t font-medium [&>tr]:last:border-b-0", className)}
      {...props}
    />
  );
}

function TableRow({
  className,
  index,
  ref,
  ...props
}: React.ComponentProps<"tr"> & {
  /** 显式下标；省略时仅在 TableBody 内按顺序自动分配。 */
  index?: number;
}) {
  const hoverCtx = React.useContext(TableHoverContext);
  const bodyIndexCtx = React.useContext(TableBodyIndexContext);
  const rowRef = React.useRef<HTMLTableRowElement>(null);
  // 首次挂载或 TableBody 因增删/排序重渲染后，按当前 DOM 顺序重新领取下标
  const autoIndexRef = React.useRef<number | undefined>(undefined);
  const generationRef = React.useRef(-1);
  if (!bodyIndexCtx) {
    autoIndexRef.current = undefined;
    generationRef.current = -1;
  } else if (
    index === undefined &&
    (autoIndexRef.current === undefined || generationRef.current !== bodyIndexCtx.generation)
  ) {
    autoIndexRef.current = bodyIndexCtx.claimIndex();
    generationRef.current = bodyIndexCtx.generation;
  }
  const rowIndex = index ?? autoIndexRef.current;
  const shouldRegister = hoverCtx != null && bodyIndexCtx != null && rowIndex !== undefined;

  useRegisterFluidHoverItem(
    shouldRegister ? hoverCtx.registerItem : undefined,
    shouldRegister ? rowIndex : undefined,
    rowRef
  );

  return (
    <tr
      ref={mergeRefs(rowRef, ref)}
      data-slot="table-row"
      data-fluid-hover-index={shouldRegister ? rowIndex : undefined}
      className={cn(
        "data-[state=selected]:bg-fill-tertiary border-b transition-colors has-aria-expanded:bg-fill-tertiary/50",
        shouldRegister && "relative z-10",
        className
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "text-default h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn("p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0", className)}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-tertiary mt-4 text-sm", className)}
      {...props}
    />
  );
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption };
