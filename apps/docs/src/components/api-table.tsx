import { useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { API_TYPE_TABLES } from "virtual:palm-api-types";
import {
  API_TABLE_HEADERS,
  resolvePropDefault,
  resolvePropDescription,
  type ApiLocale,
} from "@/lib/api-i18n";
import { copyToClipboard } from "@/lib/clipboard";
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
  const isZh = locale === "zh";
  const headers = API_TABLE_HEADERS[locale];

  const [expandedTypes, setExpandedTypes] = useState<Record<string, boolean>>({});
  const [copiedProp, setCopiedProp] = useState<string | null>(null);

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

  const hasRequired = entries.some(({ entry }) => entry.required);

  const handleCopyProp = async (propName: string) => {
    const ok = await copyToClipboard(propName);
    if (ok) {
      setCopiedProp(propName);
      window.setTimeout(() => {
        setCopiedProp((prev) => (prev === propName ? null : prev));
      }, 1400);
    }
  };

  return (
    <div className="not-prose my-4 overflow-hidden rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)]">
      {hasRequired && (
        <div className="flex items-center justify-end gap-1.5 border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-3.5 py-1.5 text-[10.5px] text-[var(--ff-subtle)]">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
          <span>{headers.required}</span>
        </div>
      )}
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
              const rowKey = `${docName}-${entry.name}`;
              const displayType = formatDisplayType(entry);
              const isExpanded = Boolean(expandedTypes[rowKey]);
              const defaultVal = resolvePropDefault(entry);
              const description = resolvePropDescription(entry, locale, docName);
              const isPropCopied = copiedProp === entry.name;

              return (
                <tr
                  key={rowKey}
                  id={`api-${entry.name}`}
                  className="align-top transition-colors duration-75 hover:bg-[var(--ff-hover)]"
                >
                  <td className="px-3.5 py-2.5 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleCopyProp(entry.name)}
                        title={
                          isZh
                            ? `点击复制属性名 ${entry.name}`
                            : `Click to copy prop name "${entry.name}"`
                        }
                        className="group/prop inline-flex cursor-pointer items-center gap-1 rounded-[4px] text-left outline-none focus-visible:ring-1 focus-visible:ring-primary"
                      >
                        <code
                          className={`font-mono text-[12px] text-[var(--ff-fg)] transition-colors group-hover/prop:text-primary ${
                            entry.deprecated ? "line-through opacity-50" : ""
                          }`}
                          style={{ fontVariationSettings: "'wght' 500" }}
                        >
                          {entry.name}
                        </code>
                        {isPropCopied && <Check className="size-3 text-primary" />}
                      </button>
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
                    {displayType.fullType ? (
                      <div className="flex flex-col items-start gap-1">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedTypes((prev) => ({ ...prev, [rowKey]: !prev[rowKey] }))
                          }
                          className="inline-flex max-w-[240px] cursor-pointer items-center gap-1 rounded-[4px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-1.5 py-0.5 text-left font-mono text-[11.5px] leading-[17px] text-[var(--ff-muted)] transition-colors hover:border-[var(--ff-hairline-strong)] hover:text-[var(--ff-fg)]"
                        >
                          <span className="truncate">{displayType.text}</span>
                          <ChevronDown
                            className={`size-3 shrink-0 text-[var(--ff-subtle)] transition-transform duration-150 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        <div className="ff-collapse" data-open={isExpanded ? "true" : "false"}>
                          <div>
                            <code className="mt-1 inline-block max-w-[260px] rounded-[4px] bg-[var(--ff-surface-1)] px-2 py-1 font-mono text-[11px] leading-[17px] break-words text-[var(--ff-fg)]">
                              {displayType.fullType}
                            </code>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <code className="inline-block max-w-[220px] font-mono text-[11.5px] leading-[18px] break-words text-[var(--ff-muted)]">
                        {displayType.text}
                      </code>
                    )}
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
