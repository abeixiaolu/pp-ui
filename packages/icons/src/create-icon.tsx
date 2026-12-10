import {
  createContext,
  createElement,
  forwardRef,
  useContext,
  useId,
  useMemo,
  type ForwardRefExoticComponent,
  type ReactNode,
  type RefAttributes,
  type SVGProps,
} from "react";

export const DEFAULT_STROKE_WIDTH = 1.5;

export type IconCategory = "outline" | "filled" | "colored";

export interface IconConfigValue {
  /**
   * Default stroke width for outline icons within the provider scope.
   * @zh 线性图标的默认描边粗细。
   * @default 1.5
   */
  strokeWidth?: number | string;
  /**
   * Keep stroke width optically constant in CSS pixels regardless of icon `size`.
   * @zh 开启后线性图标描边粗细保持绝对像素，不随 `size` 等比缩放。
   * @default false
   */
  absoluteStrokeWidth?: boolean;
}

const IconConfigContext = createContext<IconConfigValue>({});

export interface IconConfigProviderProps extends IconConfigValue {
  /**
   * Descendant elements that inherit the icon stroke configuration.
   * @zh 继承图标描边配置的子节点。
   */
  children: ReactNode;
}

export function IconConfigProvider({
  strokeWidth,
  absoluteStrokeWidth,
  children,
}: IconConfigProviderProps) {
  const parent = useContext(IconConfigContext);
  const value = useMemo<IconConfigValue>(
    () => ({
      strokeWidth: strokeWidth ?? parent.strokeWidth,
      absoluteStrokeWidth: absoluteStrokeWidth ?? parent.absoluteStrokeWidth,
    }),
    [strokeWidth, absoluteStrokeWidth, parent.strokeWidth, parent.absoluteStrokeWidth]
  );

  return <IconConfigContext.Provider value={value}>{children}</IconConfigContext.Provider>;
}

export function useIconConfig(): IconConfigValue {
  return useContext(IconConfigContext);
}

export type IconNode = readonly [
  tag: string,
  attrs: Readonly<Record<string, string | number>>,
  children?: readonly IconNode[],
];

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "color"> {
  /**
   * Width and height of the icon. Accepts a number (pixels) or any valid CSS length.
   * @zh 图标尺寸（宽高），支持像素数值或任意合法 CSS 长度值。
   * @default "1em"
   */
  size?: number | string;
  /**
   * Icon color applied to monochrome icons. Multi-color icons preserve their original palette.
   * @zh 图标颜色（作用于单色图标，多色图标默认保留原始配色）。
   * @default "currentColor"
   */
  color?: string;
  /**
   * Stroke width applied to outline icons. Accepts a unitless number or CSS length.
   * @zh 线性图标的描边粗细（仅对 `outline` 线性图标生效）。
   * @default 1.5
   */
  strokeWidth?: number | string;
  /**
   * Keep stroke width constant in screen pixels regardless of icon `size`.
   * @zh 开启后描边粗细不随 `size` 缩放，保持视觉等粗。
   * @default false
   */
  absoluteStrokeWidth?: boolean;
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

function parseNumericSize(value: number | string | undefined): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? value : null;
  }
  if (typeof value === "string") {
    const match = value.trim().match(/^(\d+(?:\.\d+)?)(?:px)?$/);
    if (match) {
      const parsed = Number(match[1]);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    }
  }
  return null;
}

function resolveOutlineStrokeWidth(
  rawStrokeWidth: number | string,
  size: number | string | undefined,
  absoluteStrokeWidth: boolean
): number | string {
  if (!absoluteStrokeWidth) {
    return rawStrokeWidth;
  }
  const numericStroke = Number(rawStrokeWidth);
  const numericSize = parseNumericSize(size);
  if (!Number.isFinite(numericStroke) || numericStroke <= 0 || numericSize === null) {
    return rawStrokeWidth;
  }
  return Number(((numericStroke * 24) / numericSize).toFixed(3));
}

export function createIcon(options: CreateIconOptions): IconComponent {
  const { name, viewBox, category, nodes, scopedIds = false } = options;

  const Component = forwardRef<SVGSVGElement, IconProps>(function Icon(
    {
      size = "1em",
      color,
      strokeWidth,
      absoluteStrokeWidth,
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
    const iconConfig = useIconConfig();
    const idPrefix = scopedIds ? reactId.replaceAll(":", "") : null;
    const isOutline = category === "outline";
    const isDecorative = !title && !ariaLabel && !ariaLabelledBy;
    const resolvedColor = category === "colored" ? color : (color ?? "currentColor");
    const resolvedFill = fill ?? (category === "filled" ? "currentColor" : "none");
    const explicitStrokeWidth = strokeWidth ?? iconConfig.strokeWidth;
    const effectiveAbsolute = absoluteStrokeWidth ?? iconConfig.absoluteStrokeWidth ?? false;
    const resolvedStrokeWidth = isOutline
      ? resolveOutlineStrokeWidth(
          explicitStrokeWidth ?? DEFAULT_STROKE_WIDTH,
          width ?? size,
          effectiveAbsolute
        )
      : strokeWidth;
    const hasStrokeOverride =
      isOutline && (explicitStrokeWidth !== undefined || effectiveAbsolute);
    const mergedClassName = className
      ? `inline-block shrink-0 align-middle ${className}`
      : "inline-block shrink-0 align-middle";

    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={viewBox}
        width={width ?? size}
        height={height ?? size}
        fill={resolvedFill}
        stroke={stroke ?? (isOutline ? "currentColor" : undefined)}
        strokeWidth={resolvedStrokeWidth}
        strokeLinecap={strokeLinecap ?? (isOutline ? "round" : undefined)}
        strokeLinejoin={strokeLinejoin ?? (isOutline ? "round" : undefined)}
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
        data-stroke-override={hasStrokeOverride ? "" : undefined}
        {...rest}
      >
        {title ? <title>{title}</title> : null}
        {renderNodes(nodes, idPrefix)}
      </svg>
    );
  });

  Component.displayName = name;
  return Component;
}
