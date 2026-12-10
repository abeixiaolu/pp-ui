import {
  forwardRef,
  type ForwardRefExoticComponent,
  type RefAttributes,
  type HTMLAttributes,
} from "react";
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
   * @expandValues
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
   * @expandValues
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
   * @expandValues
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

export interface StepIconProps
  extends
    Pick<StepItem, "status" | "number" | "numberColor">,
    Omit<HTMLAttributes<HTMLSpanElement>, "children"> {}

const StepIcon = forwardRef<HTMLSpanElement, StepIconProps>(
  (
    {
      status = "inProgress",
      number = status === "notStarted" ? 2 : 1,
      numberColor,
      className,
      ...props
    },
    ref
  ) => {
    const numbered = status === "inProgress" || status === "notStarted";
    return (
      <span
        ref={ref}
        aria-hidden={props["aria-label"] ? undefined : true}
        role={props["aria-label"] ? "img" : undefined}
        {...props}
        data-slot="step-icon"
        data-state={status}
        className={cn(
          stepIconVariants({
            status,
            numberColor: numbered ? numberColor : undefined,
          }),
          className
        )}
      >
        {numbered ? (
          number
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
    );
  }
);
StepIcon.displayName = "Steps / Step Icon";

export interface StepProps<O extends StepsOrientation = StepsOrientation> extends Pick<
  StepsProps<O>,
  "orientation" | "showDescription" | "showStatusLabel" | "showConnector" | "className"
> {
  /**
   * Content and status of this stage.
   * @zh 当前单步的标题、说明、序号与状态。
   */
  item: StepItem<StatusFor<O>>;
  /**
   * Position within the group.
   * @zh 在组合中的位置。
   * @default "middle"
   */
  position?: "middle" | "last";
}

const Step = forwardRef<HTMLLIElement, StepProps & { grouped?: boolean }>(
  (
    {
      item,
      orientation = "vertical",
      position = "middle",
      grouped = false,
      showDescription = true,
      showStatusLabel = true,
      showConnector = true,
      className,
    },
    ref
  ) => {
    const locale = useLocale();
    const labels = locale.steps ?? (locale.code.startsWith("zh") ? zhSteps : enSteps);
    const status = item.status ?? "inProgress";
    const vertical = orientation === "vertical";
    const last = position === "last";
    const connector = !last && showConnector;
    const labelVisible = vertical && showStatusLabel && status !== "incomplete";
    const number = item.number;
    const lineColor = status === "completed" ? "bg-primary" : "bg-separate-line";
    return (
      <li
        ref={ref}
        data-slot="step"
        data-orientation={orientation}
        data-state={status}
        data-position={last ? "last" : "middle"}
        aria-current={status === "inProgress" ? "step" : undefined}
        className={cn(vertical ? "relative min-w-0" : "min-w-32 max-w-[239px] flex-1", className)}
      >
        <div className="flex min-h-7 items-center gap-2">
          <StepIcon status={status} number={number} numberColor={item.numberColor} />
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
          {showConnector && !vertical && (
            <span
              aria-hidden="true"
              data-slot={last ? "step-connector-space" : "step-connector"}
              className={cn("h-px w-[27%] max-w-16 shrink-0", !last && lineColor)}
            />
          )}
        </div>
        <div className={cn("relative", vertical && !(grouped && last) && "min-h-16")}>
          {connector && vertical && (
            <span
              aria-hidden="true"
              data-slot="step-connector"
              className={cn("absolute inset-y-1 start-3.5 w-px -translate-x-1/2", lineColor)}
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
  }
);
Step.displayName = "Steps / Step";

const StepsRoot = forwardRef<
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
          const props = {
            position: index === items.length - 1 ? ("last" as const) : ("middle" as const),
            showDescription,
            showStatusLabel,
            showConnector,
          };
          const resolved = {
            ...item,
            status: item.status ?? "notStarted",
            number: /^[0-9]{1,2}$/.test(String(item.number)) ? item.number : index + 1,
          };
          return (
            <Step key={item.id} grouped {...props} orientation={orientation} item={resolved} />
          );
        })}
      </ol>
    );
  }
);
StepsRoot.displayName = "Steps";
const publicStep: ForwardRefExoticComponent<
  ((StepProps<"horizontal"> & { orientation: "horizontal" }) | StepProps<"vertical">) &
    RefAttributes<HTMLLIElement>
> = Step;
const Steps = Object.assign(StepsRoot, { Step: publicStep, StepIcon });
export { Steps, stepsVariants };
