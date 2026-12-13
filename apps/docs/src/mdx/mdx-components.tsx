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
import { ApiTable, type ApiTableProps } from "@/components/api-table";
import { Demo } from "@/components/demo";
import { DemoBox } from "@/components/demo-box";
import { ComponentPlayground, IconGallery, TokenSwatches } from "@/components/demos";
import { RadioGroupPlayground } from "@/components/demos/radio-group-playground";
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
          className="no-underline hover:underline hover:decoration-[var(--ff-hairline-strong)]"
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

function MdxTable({ children, ...props }: ComponentPropsWithoutRef<"table">) {
  const headers = extractTableHeaders(children);
  const apiTable = isApiPropTable(headers);
  const descriptionLast =
    headers.length > 0 &&
    (headers[headers.length - 1] === "说明" || headers[headers.length - 1] === "Description");

  return (
    <ScrollArea className="typeset-scroll w-full min-w-0">
      <table
        {...props}
        data-api-table={apiTable ? "" : undefined}
        data-desc-last={descriptionLast ? "" : undefined}
        className="m-0 w-full min-w-[520px]"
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
    table: MdxTable,
    Demo,
    DemoBox,
    ComponentPlayground,
    RadioGroupPlayground: (props: { locale?: "zh" | "en" }) => (
      <RadioGroupPlayground locale={locale} {...props} />
    ),
    IconGallery,
    TokenSwatches,
    AutoTypeTable: (props: ApiTableProps) => <ApiTable {...props} lang={locale} />,
  };
}
