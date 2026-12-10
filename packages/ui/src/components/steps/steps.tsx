import { forwardRef, type HTMLAttributes } from "react";
import { useLocale } from "../../config/config-provider";
import { enSteps, zhSteps } from "../../config/locales";
import { cn } from "../../lib/cn";
import { stepIconVariants, stepLabelVariants, stepsVariants } from "./theme";
import type { VariantProps } from "../../lib/tv";

export type StepStatus = NonNullable<VariantProps<typeof stepIconVariants>["status"]>;
export type StepsOrientation = "horizontal" | "vertical";
type StatusFor<O extends StepsOrientation> = O extends "vertical"
  ? Exclude<StepStatus, "incomplete">
  : StepStatus;

export interface StepItem<S extends StepStatus = StepStatus> {
  /**
   * Stable identity of this stage across updates.
   * @zh 步骤的稳定标识。
   */
  id: string;
  /**
   * Stage name. Long titles wrap within the available space.
   * @zh 步骤标题，空间不足时自动换行。
   */
  title: string;
  /**
   * Supporting text below the header.
   * @zh 步骤标题下方的辅助说明。
   */
  description?: string;
  /**
   * Business status supplied by the host. Incomplete is horizontal only.
   * @zh 由业务传入的状态，未完成仅用于横向步骤。
   * @default "notStarted"
   */
  status?: S;
  /**
   * One or two digits for a numbered state. Defaults to its one-based position.
   * @zh 数字状态的序号，支持一至两位，默认从 1 开始排列。
   */
  number?: string | number;
  /**
   * Optional semantic text color for a numbered marker.
   * @zh 数字状态的文字颜色，可选库内语义颜色。
   */
  numberColor?: NonNullable<VariantProps<typeof stepIconVariants>["numberColor"]>;
}

export interface StepsProps<O extends StepsOrientation = StepsOrientation> extends Omit<
  HTMLAttributes<HTMLOListElement>,
  "children"
> {
  /**
   * Ordered stages of the process. The design supports two through six.
   * @zh 按业务顺序提供步骤，正式设计覆盖 2 至 6 步。
   */
  items: readonly StepItem<StatusFor<O>>[];
  /**
   * Layout direction. Vertical supports completed, inProgress, notStarted and error.
   * @zh 排列方向，纵向支持已完成、进行中、未开始和错误。
   * @default "horizontal"
   */
  orientation?: O;
  /**
   * Show the available descriptions across the whole group.
   * @zh 整组统一显示辅助说明。
   * @default true
   */
  showDescription?: boolean;
  /**
   * Show visible status labels on vertical steps.
   * @zh 在纵向步骤标题旁显示完整状态标签。
   * @default true
   */
  showStatusLabel?: boolean;
  /**
   * Connect consecutive stages. The last stage never has a trailing line.
   * @zh 连接相邻步骤，末步自动收起尾线。
   * @default true
   */
  showConnector?: boolean;
}

const checkPath =
  "M8.66667 14L12.2391 17.5724C12.2911 17.6245 12.3755 17.6245 12.4276 17.5724L19.3333 10.6667";
const errorPath = "M9.66898 18.331L18.331 9.66897M18.331 18.331L9.66897 9.66897";

const Steps = forwardRef<
  HTMLOListElement,
  StepsProps<"horizontal"> | (StepsProps<"vertical"> & { orientation: "vertical" })
>(
  (
    {
      items,
      orientation = "horizontal",
      showDescription = true,
      showStatusLabel = true,
      showConnector = true,
      className,
      ...rest
    },
    ref
  ) => {
    const locale = useLocale();
    const labels = locale.steps ?? (locale.code.startsWith("zh") ? zhSteps : enSteps);
    const vertical = orientation === "vertical";
    return (
      <ol
        ref={ref}
        aria-label={labels.list}
        data-slot="steps"
        data-orientation={orientation}
        className={cn(stepsVariants({ orientation }), className)}
        {...rest}
      >
        {items.map((item, index) => {
          const status = item.status ?? "notStarted";
          const last = index === items.length - 1;
          const connector = !last && showConnector;
          const numbered = status === "inProgress" || status === "notStarted";
          const labelVisible = vertical && showStatusLabel && status !== "incomplete";
          return (
            <li
              key={item.id}
              data-slot="step"
              data-state={status}
              data-position={last ? "last" : "middle"}
              aria-current={status === "inProgress" ? "step" : undefined}
              className={
                vertical ? "relative min-w-0 not-last:min-h-23" : "min-w-32 max-w-[239px] flex-1"
              }
            >
              <div className="flex min-h-7 items-center gap-2">
                <span
                  aria-hidden="true"
                  data-slot="step-icon"
                  className={stepIconVariants({
                    status,
                    numberColor: numbered ? item.numberColor : undefined,
                  })}
                >
                  {numbered ? (
                    /^[0-9]{1,2}$/.test(String(item.number)) ? (
                      item.number
                    ) : (
                      index + 1
                    )
                  ) : (
                    <svg viewBox="0 0 28 28" fill="none" className="size-full" focusable="false">
                      <path
                        d={status === "error" ? errorPath : checkPath}
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                </span>
                <span
                  data-slot="step-title"
                  className={cn(
                    "min-w-0 wrap-anywhere text-pp-md font-medium text-main",
                    !vertical && "flex-1"
                  )}
                >
                  {item.title}
                </span>
                {labelVisible ? (
                  <span data-slot="step-status" className={stepLabelVariants({ status })}>
                    {labels[status]}
                  </span>
                ) : (
                  <span className="sr-only">{labels[status]}</span>
                )}
                {connector && !vertical && (
                  <span
                    aria-hidden="true"
                    data-slot="step-connector"
                    className="h-px w-[27%] max-w-16 shrink-0 bg-separate-line"
                  />
                )}
              </div>
              <div className={cn("relative", vertical && !last && "min-h-16")}>
                {connector && vertical && (
                  <span
                    aria-hidden="true"
                    data-slot="step-connector"
                    className="absolute inset-y-1 start-3.5 w-px -translate-x-1/2 bg-separate-line"
                  />
                )}
                {showDescription && item.description && (
                  <p
                    data-slot="step-description"
                    className={cn(
                      "m-0 wrap-anywhere py-1 text-pp-sm text-normal",
                      vertical ? "ps-10" : "ps-9"
                    )}
                  >
                    {item.description}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }
);
Steps.displayName = "Steps";

export { Steps, stepsVariants };
