import {
  Children,
  isValidElement,
  type ComponentPropsWithoutRef,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from "react";
import { Link } from "@tanstack/react-router";
import { ScrollArea } from "@palmpay/ui";
import {
  ApiStackedList,
  ApiTable,
  type ApiStackedRow,
  type ApiTableProps,
} from "@/components/api-table";
import { Demo } from "@/components/demo";
import { DemoBox } from "@/components/demo-box";
import { ComponentPlayground, IconGallery, TokenSwatches } from "@/components/demos";
import { AlertPlayground } from "@/components/demos/alert-playground";
import { AvatarPlayground } from "@/components/demos/avatar-playground";
import { ButtonGroupPlayground } from "@/components/demos/button-group-playground";
import { ButtonPlayground } from "@/components/demos/button-playground";
import { CheckboxPlayground } from "@/components/demos/checkbox-playground";
import { InputPlayground } from "@/components/demos/input-playground";
import { TooltipPlayground } from "@/components/demos/tooltip-playground";
import { AccordionPlayground } from "@/components/demos/accordion-playground";
import { RadioGroupPlayground } from "@/components/demos/radio-group-playground";
import { SelectPlayground } from "@/components/demos/select-playground";
import { DatePickerPlayground } from "@/components/demos/date-picker-playground";
import { DateRangePickerPlayground } from "@/components/demos/date-range-picker-playground";
import { DateCalendarPlayground } from "@/components/demos/date-calendar-playground";
import { ToastPlayground } from "@/components/demos/toast-playground";
import { TextareaPlayground } from "@/components/demos/textarea-playground";
import { API_TABLE_HEADERS } from "@/lib/api-i18n";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";
import { CodeBlock } from "@/mdx/code-block";

function textOfNode(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOfNode).join("");
  if (isValidElement(node)) {
    return textOfNode((node.props as { children?: ReactNode }).children);
  }
  return "";
}

function extractTableHeaders(children: ReactNode): string[] {
  const headerRows: ReactElement[] = [];

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const type = child.type;
    const childProps = child.props as { children?: ReactNode };

    if (type === "thead") {
      Children.forEach(childProps.children, (row) => {
        if (isValidElement(row) && row.type === "tr") headerRows.push(row);
      });
      return;
    }

    // 无 thead 时，首行 tr 当作表头
    if (type === "tr" && headerRows.length === 0) {
      headerRows.push(child);
    }
  });

  const headerRow = headerRows[0];
  if (!headerRow) return [];

  const headers: string[] = [];
  Children.forEach((headerRow.props as { children?: ReactNode }).children, (cell) => {
    if (!isValidElement(cell)) return;
    if (cell.type !== "th" && cell.type !== "td") return;
    headers.push(textOfNode((cell.props as { children?: ReactNode }).children).trim());
  });
  return headers;
}

/** 与 AutoTypeTable 列序一致：属性/方法 | 类型 | 默认值 | 说明 */
function isApiPropTable(headers: string[]): boolean {
  if (headers.length !== 4) return false;
  const [, type, defaultValue, description] = headers;
  return (
    (description === "说明" || description === "Description") &&
    (type === "类型" || type === "Type") &&
    (defaultValue === "默认值" || defaultValue === "Default")
  );
}

function collectTableRows(children: ReactNode): ReactElement[] {
  const rows: ReactElement[] = [];

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const type = child.type;
    const childProps = child.props as { children?: ReactNode };

    if (type === "thead" || type === "tbody") {
      Children.forEach(childProps.children, (row) => {
        if (isValidElement(row) && row.type === "tr") rows.push(row);
      });
      return;
    }

    if (type === "tr") rows.push(child);
  });

  return rows;
}

function extractCellNodes(row: ReactElement): ReactNode[] {
  const cells: ReactNode[] = [];
  Children.forEach((row.props as { children?: ReactNode }).children, (cell) => {
    if (!isValidElement(cell)) return;
    if (cell.type !== "th" && cell.type !== "td") return;
    cells.push((cell.props as { children?: ReactNode }).children);
  });
  return cells;
}

function isEmptyDefault(text: string): boolean {
  const trimmed = text.trim();
  return trimmed.length === 0 || trimmed === "—" || trimmed === "-" || trimmed === "–";
}

/** 把手写四列表头 API Markdown 表转成与 ApiTable 一致的堆叠列表 */
function markdownTableToStackedRows(children: ReactNode): ApiStackedRow[] {
  const rows = collectTableRows(children);
  // 跳过表头行
  return rows.slice(1).flatMap((row, index) => {
    const cells = extractCellNodes(row);
    if (cells.length < 4) return [];

    const [nameNode, typeNode, defaultNode, descriptionNode] = cells;
    const nameText = textOfNode(nameNode).trim().replace(/^`|`$/g, "");
    const defaultText = textOfNode(defaultNode).trim().replace(/^`|`$/g, "");

    return [
      {
        id: nameText || `row-${index}`,
        name: nameText || nameNode,
        type: typeNode,
        defaultValue: isEmptyDefault(defaultText) ? undefined : defaultText,
        description: descriptionNode,
      },
    ];
  });
}

function HeadingWithAnchor({
  as: Tag,
  id,
  locale,
  children,
  ...props
}: ComponentPropsWithoutRef<"h2"> & { as: "h2" | "h3"; locale: "zh" | "en" }) {
  const { showToast } = useDocsSettings();

  const handleAnchorClick = () => {
    if (!id || typeof window === "undefined") return;
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    void copyToClipboard(url).then((ok) => {
      if (ok) {
        showToast({
          key: "#",
          label: locale === "zh" ? "已复制章节链接" : "Section link copied",
          durationMs: 1500,
        });
      }
    });
  };

  return (
    <Tag id={id} {...props} className="group relative flex items-center gap-1.5">
      {id ? (
        <a
          href={`#${id}`}
          onClick={handleAnchorClick}
          title={locale === "zh" ? "点击复制章节链接" : "Click to copy section link"}
          className="no-underline hover:underline hover:decoration-(--pp-hairline-strong)"
        >
          {children}
          <span
            aria-hidden="true"
            className="text-site-caption ml-1.5 font-mono text-primary opacity-0 transition-opacity duration-fast group-hover:opacity-100"
          >
            #
          </span>
        </a>
      ) : (
        children
      )}
    </Tag>
  );
}

function MdxLink({ href = "", children, ...props }: ComponentPropsWithoutRef<"a">) {
  const isExternal = /^https?:\/\//.test(href);
  const isHash = href.startsWith("#");
  const isAsset = href === "/llms.txt";

  if (isExternal || isHash || isAsset) {
    return (
      <a
        href={href}
        target={isExternal || isAsset ? "_blank" : undefined}
        rel={isExternal || isAsset ? "noreferrer" : undefined}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={href as never} {...(props as Record<string, unknown>)}>
      {children}
    </Link>
  );
}

function MdxTable({
  children,
  locale,
  ...props
}: ComponentPropsWithoutRef<"table"> & { locale: "zh" | "en" }) {
  const headers = extractTableHeaders(children);
  const apiTable = isApiPropTable(headers);

  // 手写 API 属性表走堆叠列表，与 AutoTypeTable 视觉一致
  if (apiTable) {
    const rows = markdownTableToStackedRows(children);
    const labels = API_TABLE_HEADERS[locale];
    return (
      <ApiStackedList
        rows={rows}
        defaultLabel={labels.defaultValue}
        requiredLabel={labels.required}
        deprecatedLabel={labels.deprecated}
      />
    );
  }

  const descriptionLast =
    headers.length > 0 &&
    (headers[headers.length - 1] === "说明" || headers[headers.length - 1] === "Description");

  return (
    <ScrollArea className="typeset-scroll w-full min-w-0">
      <table
        {...props}
        data-desc-last={descriptionLast ? "" : undefined}
        className="m-0 w-full min-w-130"
      >
        {children}
      </table>
    </ScrollArea>
  );
}

export function createMdxComponents(locale: "zh" | "en"): Record<string, ComponentType<any>> {
  return {
    h2: (props: ComponentPropsWithoutRef<"h2">) => (
      <HeadingWithAnchor as="h2" locale={locale} {...props} />
    ),
    h3: (props: ComponentPropsWithoutRef<"h3">) => (
      <HeadingWithAnchor as="h3" locale={locale} {...props} />
    ),
    a: MdxLink,
    pre: (props: ComponentPropsWithoutRef<"pre">) => <CodeBlock {...props} locale={locale} />,
    table: (props: ComponentPropsWithoutRef<"table">) => <MdxTable locale={locale} {...props} />,
    Demo,
    DemoBox,
    ComponentPlayground,
    RadioGroupPlayground: (props: { locale?: "zh" | "en" }) => (
      <RadioGroupPlayground locale={locale} {...props} />
    ),
    ButtonPlayground: (props: { locale?: "zh" | "en" }) => (
      <ButtonPlayground locale={locale} {...props} />
    ),
    ButtonGroupPlayground: (props: { locale?: "zh" | "en" }) => (
      <ButtonGroupPlayground locale={locale} {...props} />
    ),
    AlertPlayground: (props: { locale?: "zh" | "en" }) => (
      <AlertPlayground locale={locale} {...props} />
    ),
    AvatarPlayground: (props: { locale?: "zh" | "en" }) => (
      <AvatarPlayground locale={locale} {...props} />
    ),
    CheckboxPlayground: (props: { locale?: "zh" | "en" }) => (
      <CheckboxPlayground locale={locale} {...props} />
    ),
    InputPlayground: (props: { locale?: "zh" | "en" }) => (
      <InputPlayground locale={locale} {...props} />
    ),
    TextareaPlayground: (props: { locale?: "zh" | "en" }) => (
      <TextareaPlayground locale={locale} {...props} />
    ),
    TooltipPlayground: (props: { locale?: "zh" | "en" }) => (
      <TooltipPlayground locale={locale} {...props} />
    ),
    SelectPlayground: (props: { locale?: "zh" | "en" }) => (
      <SelectPlayground locale={locale} {...props} />
    ),
    DatePickerPlayground: (props: { locale?: "zh" | "en" }) => (
      <DatePickerPlayground locale={locale} {...props} />
    ),
    DateRangePickerPlayground: (props: { locale?: "zh" | "en" }) => (
      <DateRangePickerPlayground locale={locale} {...props} />
    ),
    DateCalendarPlayground: (props: { locale?: "zh" | "en" }) => (
      <DateCalendarPlayground locale={locale} {...props} />
    ),
    AccordionPlayground: (props: { locale?: "zh" | "en" }) => (
      <AccordionPlayground locale={locale} {...props} />
    ),
    ToastPlayground: (props: { locale?: "zh" | "en" }) => (
      <ToastPlayground locale={locale} {...props} />
    ),
    IconGallery,
    TokenSwatches,
    AutoTypeTable: (props: ApiTableProps) => <ApiTable {...props} lang={locale} />,
  };
}
