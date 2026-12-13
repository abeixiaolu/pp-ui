import type { ReactNode } from "react";
import { API_TYPE_TABLES } from "virtual:palm-api-types";
import {
  API_TABLE_HEADERS,
  resolvePropDefault,
  resolvePropDescription,
  type ApiLocale,
} from "@/lib/api-i18n";
import type { ApiPropEntry } from "@/mdx/types";

export interface ApiTableProps {
  path?: string;
  name?: string;
  lang?: string;
}

export type ApiStackedRow = {
  /** React key；也可作为锚点后缀 */
  id: string;
  /** 锚点后缀，缺省用 id；AutoTypeTable 用纯属性名以保持 `#api-variant` */
  anchorId?: string;
  name: ReactNode;
  type: ReactNode;
  defaultValue?: ReactNode;
  description?: ReactNode;
  required?: boolean;
  deprecated?: boolean;
};

/** 优先展示简化类型，避免展开长 import 路径 */
function formatDisplayType(entry: ApiPropEntry): string {
  const full = entry.type.replace(/\s+/g, " ").trim();
  const simplified = entry.simplifiedType.replace(/\s+/g, " ").trim();
  return simplified || full;
}

function renderInlineMarkdown(text: string): ReactNode {
  if (!text) return <span className="text-[var(--ff-subtle)]">—</span>;

  const segments = text.split(/(`[^`]+`)/g);
  return segments.map((segment, idx) => {
    if (segment.startsWith("`") && segment.endsWith("`") && segment.length > 2) {
      return (
        <code key={idx} className="font-mono text-site-caption text-[var(--ff-fg)]">
          {segment.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{segment}</span>;
  });
}

/** 堆叠式属性列表：AutoTypeTable 与手写 Markdown API 表共用 */
export function ApiStackedList({
  rows,
  defaultLabel,
  requiredLabel,
  deprecatedLabel,
}: {
  rows: ApiStackedRow[];
  defaultLabel: string;
  requiredLabel?: string;
  deprecatedLabel?: string;
}) {
  return (
    <dl className="not-prose w-full min-w-0">
      {rows.map((row) => (
        <div
          key={row.id}
          id={`api-${row.anchorId ?? row.id}`}
          className="border-b border-[var(--ff-hairline)] py-3 last:border-b-0"
        >
          <dt className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <code
              className={`font-mono text-site-caption font-semibold text-[var(--ff-fg)] ${
                row.deprecated ? "line-through opacity-50" : ""
              }`}
            >
              {row.name}
            </code>
            {row.required && requiredLabel ? (
              <span
                className="text-site-caption text-[var(--ff-muted)]"
                title={requiredLabel}
                aria-label={requiredLabel}
              >
                *
              </span>
            ) : null}
            {row.defaultValue != null ? (
              <span className="inline-flex items-baseline gap-1 text-site-caption text-[var(--ff-subtle)]">
                <span>{defaultLabel}:</span>
                <code className="font-mono text-[var(--ff-muted)]">{row.defaultValue}</code>
              </span>
            ) : null}
            {row.deprecated && deprecatedLabel ? (
              <span className="text-site-micro text-warning">{deprecatedLabel}</span>
            ) : null}
          </dt>

          <dd className="mt-1.5 font-mono text-site-caption break-words whitespace-pre-wrap text-[var(--ff-muted)] [&_code]:font-mono [&_code]:text-site-caption [&_code]:break-words [&_code]:whitespace-pre-wrap [&_code]:text-[var(--ff-muted)]">
            {row.type}
          </dd>

          {row.description != null ? (
            <dd className="text-site-body mt-1.5 leading-relaxed text-[var(--ff-muted)]">
              {row.description}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}

/** 堆叠式属性列表：消除横向滚动，类型与说明均可自然换行 */
export function ApiTable({ path, name, lang = "zh" }: ApiTableProps) {
  const locale: ApiLocale = lang === "en" ? "en" : "zh";
  const headers = API_TABLE_HEADERS[locale];

  const key = path && name ? `${path}::${name}` : "";
  const docs = API_TYPE_TABLES[key] ?? [];
  const entries = docs.flatMap((doc) =>
    doc.entries.map((entry) => ({
      docName: doc.name,
      entry,
    }))
  );

  if (entries.length === 0) {
    return (
      <div className="not-prose typeset-scroll text-site-body py-4 text-[var(--ff-muted)]">
        {headers.empty}
      </div>
    );
  }

  const rows: ApiStackedRow[] = entries.map(({ docName, entry }) => {
    const defaultVal = resolvePropDefault(entry);
    const description = resolvePropDescription(entry, locale, docName);
    return {
      id: `${docName}-${entry.name}`,
      anchorId: entry.name,
      name: entry.name,
      type: formatDisplayType(entry),
      defaultValue: defaultVal,
      description: renderInlineMarkdown(description),
      required: entry.required,
      deprecated: entry.deprecated,
    };
  });

  return (
    <ApiStackedList
      rows={rows}
      defaultLabel={headers.defaultValue}
      requiredLabel={headers.required}
      deprecatedLabel={headers.deprecated}
    />
  );
}
