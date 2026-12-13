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

  return (
    <dl className="not-prose w-full min-w-0">
      {entries.map(({ docName, entry }) => {
        const rowKey = `${docName}-${entry.name}`;
        const displayType = formatDisplayType(entry);
        const defaultVal = resolvePropDefault(entry);
        const description = resolvePropDescription(entry, locale, docName);

        return (
          <div
            key={rowKey}
            id={`api-${entry.name}`}
            className="border-b border-[var(--ff-hairline)] py-3 last:border-b-0"
          >
            {/* 第一行：属性名 + 必填 + 默认值 + 废弃 */}
            <dt className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <code
                className={`font-mono text-site-caption font-semibold text-[var(--ff-fg)] ${
                  entry.deprecated ? "line-through opacity-50" : ""
                }`}
              >
                {entry.name}
              </code>
              {entry.required && (
                <span
                  className="text-site-caption text-[var(--ff-muted)]"
                  title={headers.required}
                  aria-label={headers.required}
                >
                  *
                </span>
              )}
              {defaultVal ? (
                <span className="inline-flex items-baseline gap-1 text-site-caption text-[var(--ff-subtle)]">
                  <span>{headers.defaultValue}:</span>
                  <code className="font-mono text-[var(--ff-muted)]">{defaultVal}</code>
                </span>
              ) : null}
              {entry.deprecated && (
                <span className="text-site-micro text-warning">{headers.deprecated}</span>
              )}
            </dt>

            {/* 第二行：完整类型，自然换行 */}
            <dd className="mt-1.5">
              <code className="font-mono text-site-caption break-words whitespace-pre-wrap text-[var(--ff-muted)]">
                {displayType}
              </code>
            </dd>

            {/* 第三行：说明文案 */}
            <dd className="text-site-body mt-1.5 leading-relaxed text-[var(--ff-muted)]">
              {renderInlineMarkdown(description)}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
