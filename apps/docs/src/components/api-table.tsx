import type { ReactNode } from "react";
import { ScrollArea } from "@palmpay/ui";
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
        <code
          key={idx}
          className="font-mono text-site-caption text-[var(--ff-fg)]"
        >
          {segment.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{segment}</span>;
  });
}

/** 对齐 FF PropsTable：无卡片壳，text-site-body + mono caption */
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
    <div className="not-prose typeset-scroll w-full min-w-0">
      <ScrollArea
        orientation="horizontal"
        className="w-full min-w-0"
        viewportClassName="scroll-fade-x"
      >
        <table className="text-site-body w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--ff-hairline)]">
              <th
                scope="col"
                className="px-3 py-2 pl-0 text-[var(--ff-fg)]"
                style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
              >
                {headers.prop}
              </th>
              <th
                scope="col"
                className="min-w-32 px-3 py-2 text-[var(--ff-fg)]"
                style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
              >
                {headers.type}
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-[var(--ff-fg)]"
                style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
              >
                {headers.defaultValue}
              </th>
              <th
                scope="col"
                className="min-w-64 px-3 py-2 text-[var(--ff-fg)]"
                style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
              >
                {headers.description}
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map(({ docName, entry }) => {
              const rowKey = `${docName}-${entry.name}`;
              const displayType = formatDisplayType(entry);
              const defaultVal = resolvePropDefault(entry);
              const description = resolvePropDescription(entry, locale, docName);

              return (
                <tr
                  key={rowKey}
                  id={`api-${entry.name}`}
                  className="align-top border-b border-[var(--ff-hairline)]/40"
                >
                  <td className="px-3 py-2 pl-0">
                    <code
                      className={`font-mono text-site-caption text-[var(--ff-fg)] ${
                        entry.deprecated ? "line-through opacity-50" : ""
                      }`}
                    >
                      {entry.name}
                    </code>
                    {entry.required && (
                      <span className="text-site-caption ml-1 text-[var(--ff-muted)]">*</span>
                    )}
                    {entry.deprecated && (
                      <span className="text-site-micro ml-1.5 text-warning">
                        {headers.deprecated}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <code className="font-mono text-site-caption text-[var(--ff-muted)]">
                      {displayType}
                    </code>
                  </td>
                  <td className="px-3 py-2">
                    {defaultVal ? (
                      <code className="font-mono text-site-caption text-[var(--ff-fg)]">
                        {defaultVal}
                      </code>
                    ) : (
                      <span className="text-[var(--ff-subtle)]">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-[var(--ff-muted)]">
                    {renderInlineMarkdown(description)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollArea>
    </div>
  );
}
