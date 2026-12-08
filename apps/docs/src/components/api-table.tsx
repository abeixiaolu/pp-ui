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

function formatDisplayType(entry: ApiPropEntry): { text: string; fullType?: string } {
  const full = entry.type.replace(/\s+/g, " ").trim();
  const simplified = entry.simplifiedType.replace(/\s+/g, " ").trim();

  if (full.length > 0 && full.length <= 120) {
    return { text: full };
  }

  return {
    text: simplified || full,
    fullType: full !== simplified ? full : undefined,
  };
}

function renderInlineMarkdown(text: string): ReactNode {
  if (!text) return <span className="text-disable">—</span>;

  const segments = text.split(/(`[^`]+`)/g);
  return segments.map((segment, idx) => {
    if (segment.startsWith("`") && segment.endsWith("`") && segment.length > 2) {
      return (
        <code
          key={idx}
          className="mx-0.5 rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-1.5 py-0.5 font-mono text-[11.5px] text-[var(--ff-fg)]"
        >
          {segment.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{segment}</span>;
  });
}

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
      <div className="not-prose my-5 rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-4 py-6 text-center text-[12.5px] text-[var(--ff-muted)]">
        {headers.empty}
      </div>
    );
  }

  return (
    <div className="not-prose my-4 overflow-hidden rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)]">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] text-[11px] text-[var(--ff-subtle)]">
              <th scope="col" className="px-3.5 py-2 font-medium whitespace-nowrap">
                {headers.prop}
              </th>
              <th scope="col" className="px-3.5 py-2 font-medium whitespace-nowrap">
                {headers.type}
              </th>
              <th scope="col" className="px-3.5 py-2 font-medium whitespace-nowrap">
                {headers.defaultValue}
              </th>
              <th scope="col" className="px-3.5 py-2 font-medium">
                {headers.description}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--ff-hairline)]">
            {entries.map(({ docName, entry }) => {
              const displayType = formatDisplayType(entry);
              const defaultVal = resolvePropDefault(entry);
              const description = resolvePropDescription(entry, locale, docName);

              return (
                <tr
                  key={`${docName}-${entry.name}`}
                  id={`api-${entry.name}`}
                  className="align-top transition-colors duration-75 hover:bg-[var(--ff-hover)]"
                >
                  <td className="px-3.5 py-2.5 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <code
                        className={`font-mono text-[12px] text-[var(--ff-fg)] ${
                          entry.deprecated ? "line-through opacity-50" : ""
                        }`}
                        style={{ fontVariationSettings: "'wght' 500" }}
                      >
                        {entry.name}
                      </code>
                      {entry.required && (
                        <span
                          title={headers.required}
                          aria-label={headers.required}
                          className="size-1.5 rounded-full bg-primary"
                        />
                      )}
                      {entry.deprecated && (
                        <span className="rounded-[var(--ff-radius)] bg-warning-bg px-1 py-0.5 font-mono text-[10px] text-warning">
                          {headers.deprecated}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-3.5 py-2.5">
                    <code
                      title={displayType.fullType}
                      className="inline-block max-w-[220px] font-mono text-[11.5px] leading-[18px] break-words text-[var(--ff-muted)]"
                    >
                      {displayType.text}
                    </code>
                  </td>

                  <td className="px-3.5 py-2.5 whitespace-nowrap">
                    {defaultVal ? (
                      <code className="pp-tabular-nums rounded-[var(--ff-radius)] bg-[var(--ff-surface-1)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ff-fg)]">
                        {defaultVal}
                      </code>
                    ) : (
                      <span className="text-[12px] text-[var(--ff-subtle)]">—</span>
                    )}
                  </td>

                  <td className="px-3.5 py-2.5 text-[12.5px] leading-[19px] text-[var(--ff-muted)]">
                    {renderInlineMarkdown(description)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
