"use client";

import {
  createElement,
  forwardRef,
  useId,
  type ForwardRefExoticComponent,
  type RefAttributes,
  type SVGProps,
} from "react";

export type IconCategory = "outline" | "filled" | "colored";

export type IconNode = readonly [
  tag: string,
  attrs: Readonly<Record<string, string | number>>,
  children?: readonly IconNode[],
];

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "color" | "strokeWidth"> {
  /**
   * Width and height of the icon. Accepts a number (pixels) or any valid CSS length.
   * @zh 图标尺寸（宽高），支持像素数值或任意合法 CSS 长度值。
   * @default 16
   */
  size?: number | string;
  /**
   * Icon color applied to monochrome icons. Multi-color icons preserve their original palette.
   * @zh 图标颜色（作用于单色图标，多色图标默认保留原始配色）。
   * @default "currentColor"
   */
  color?: string;
  /**
   * Accessible title rendered inside `<title>` when the icon conveys standalone meaning.
   * @zh 图标的无障碍标题，传入后会渲染 `<title>` 并自动启用 `role="img"`。
   */
  title?: string;
}

export type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;

export interface CreateIconOptions {
  /**
   * Display name of the generated icon component.
   * @zh 生成图标组件的显示名称。
   */
  name: string;
  /**
   * SVG `viewBox` attribute.
   * @zh SVG 的 `viewBox` 属性值。
   */
  viewBox: string;
  /**
   * Icon visual category (`outline`, `filled`, or `colored`).
   * @zh 图标视觉分类（线性 `outline`、面性 `filled`、多色 `colored`）。
   */
  category: IconCategory;
  /**
   * Root presentation attributes copied from the source SVG (e.g. `strokeWidth`, `fill`).
   * @zh 从源 SVG 根节点拷贝的呈现属性（如 `strokeWidth`、`fill`），运行时不会被调用方覆盖描边。
   */
  attrs?: Readonly<Record<string, string | number>>;
  /**
   * Serialized SVG child node tree.
   * @zh 序列化后的 SVG 子节点树。
   */
  nodes: readonly IconNode[];
  /**
   * Whether the SVG contains internal `id` references (e.g. `<clipPath>`, gradients) that need per-instance scoping.
   * @zh 是否包含需要按实例隔离的内部 `id` 引用（如 `<clipPath>`、渐变）。
   * @default false
   */
  scopedIds?: boolean;
}

function rewriteAttrs(
  attrs: Readonly<Record<string, string | number>>,
  idPrefix: string
): Record<string, string | number> {
  const next: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value !== "string") {
      next[key] = value;
      continue;
    }
    if (key === "id") {
      next[key] = `${idPrefix}-${value}`;
    } else if (key === "href" && value.startsWith("#")) {
      next[key] = `#${idPrefix}-${value.slice(1)}`;
    } else if (value.includes("url(#")) {
      next[key] = value.replaceAll("url(#", `url(#${idPrefix}-`);
    } else {
      next[key] = value;
    }
  }
  return next;
}

function renderNodes(
  nodes: readonly IconNode[],
  idPrefix: string | null,
  keyPrefix = ""
): ReturnType<typeof createElement>[] {
  return nodes.map(([tag, attrs, children], index) => {
    const key = `${keyPrefix}${index}`;
    const resolvedAttrs = idPrefix ? rewriteAttrs(attrs, idPrefix) : attrs;
    const childElements = children ? renderNodes(children, idPrefix, `${key}-`) : undefined;
    return createElement(tag, { ...resolvedAttrs, key }, childElements);
  });
}

function toAttrString(value: string | number | undefined): string | undefined {
  return value === undefined ? undefined : String(value);
}

export function createIcon(options: CreateIconOptions): IconComponent {
  const { name, viewBox, category, nodes, scopedIds = false, attrs: sourceAttrs = {} } = options;
  const {
    fill: sourceFill,
    stroke: sourceStroke,
    strokeWidth: sourceStrokeWidth,
    strokeLinecap: sourceStrokeLinecap,
    strokeLinejoin: sourceStrokeLinejoin,
    ...otherSourceAttrs
  } = sourceAttrs;

  const Component = forwardRef<SVGSVGElement, IconProps>(function Icon(
    {
      size = 16,
      color,
      title,
      className,
      width,
      height,
      fill,
      stroke,
      strokeLinecap,
      strokeLinejoin,
      role,
      "aria-hidden": ariaHidden,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      ...rest
    },
    ref
  ) {
    const reactId = useId();
    const idPrefix = scopedIds ? reactId.replaceAll(":", "") : null;
    const isOutline = category === "outline";
    const isDecorative = !title && !ariaLabel && !ariaLabelledBy;
    const resolvedColor = category === "colored" ? color : (color ?? "currentColor");
    const resolvedFill =
      fill ?? toAttrString(sourceFill) ?? (category === "filled" ? "currentColor" : "none");
    const resolvedStroke =
      stroke ?? toAttrString(sourceStroke) ?? (isOutline ? "currentColor" : undefined);
    const resolvedStrokeLinecap =
      strokeLinecap ??
      (toAttrString(sourceStrokeLinecap) as typeof strokeLinecap) ??
      (isOutline ? "round" : undefined);
    const resolvedStrokeLinejoin =
      strokeLinejoin ??
      (toAttrString(sourceStrokeLinejoin) as typeof strokeLinejoin) ??
      (isOutline ? "round" : undefined);
    const mergedClassName = className
      ? `inline-block shrink-0 align-middle ${className}`
      : "inline-block shrink-0 align-middle";

    // 丢弃调用方通过 rest 传入的描边相关字段，始终使用源 SVG 描边
    const {
      strokeWidth: _ignoredStrokeWidth,
      absoluteStrokeWidth: _ignoredAbsoluteStrokeWidth,
      ...safeRest
    } = rest as typeof rest & {
      strokeWidth?: unknown;
      absoluteStrokeWidth?: unknown;
    };

    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        width={width ?? size}
        height={height ?? size}
        {...otherSourceAttrs}
        {...safeRest}
        viewBox={viewBox}
        fill={resolvedFill}
        stroke={resolvedStroke}
        strokeWidth={sourceStrokeWidth}
        strokeLinecap={resolvedStrokeLinecap}
        strokeLinejoin={resolvedStrokeLinejoin}
        color={resolvedColor}
        className={mergedClassName}
        role={role ?? (isDecorative ? undefined : "img")}
        aria-hidden={ariaHidden ?? (isDecorative ? true : undefined)}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        focusable="false"
        data-slot="icon"
        data-icon={name}
        data-category={category}
      >
        {title ? <title>{title}</title> : null}
        {renderNodes(nodes, idPrefix)}
      </svg>
    );
  });

  Component.displayName = name;
  return Component;
}
