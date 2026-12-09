import { useState, type ReactNode } from "react";
import { ScrollArea } from "@palmpay/ui";
import { Check, ChevronDown, Copy } from "lucide-react";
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

  if (full.length > 0 && full.length <= 56) {
    return { text: full };
  }

  if (simplified && simplified.length <= 56 && simplified !== full) {
    return {
      text: simplified,
      fullType: full,
    };
  }

  if (full.length > 56) {
    return {
      text: `${full.slice(0, 50)}…`,
      fullType: full,
    };
  }

  return { text: simplified || full };
}

function renderInlineMarkdown(text: string): ReactNode {
  if (!text) return <span className="text-disable">—</span>;

  const segments = text.split(/(`[^`]+`)/g);
  return segments.map((segment, idx) => {
    if (segment.startsWith("`") && segment.endsWith("`") && segment.length > 2) {
      return (
        <code
          key={idx}
          className="mx-0.5 rounded-[min(var(--ff-radius),5px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-1.5 py-0.5 font-mono text-[11.5px] text-[var(--ff-fg)]"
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
      <div className="not-prose my-5 rounded-[min(var(--ff-radius),12px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] px-4 py-6 text-center text-[12.5px] text-[var(--ff-muted)] shadow-[var(--ff-shadow-surface-2)]">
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
    <div className="not-prose my-5 overflow-hidden rounded-[min(var(--ff-radius),12px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] shadow-[var(--ff-shadow-card)]">
      {/* Table Top Metadata Bar */}
      <div className="flex items-center justify-between border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-1)]/80 px-4 py-2 text-[11px] text-[var(--ff-subtle)]">
        <div className="flex items-center gap-2 font-mono">
          <span className="font-semibold text-[var(--ff-fg)]">{name ?? "Props"}</span>
          <span className="pp-tabular-nums rounded-full bg-[var(--ff-surface-2)] px-1.5 py-0.2 text-[10px] shadow-[var(--ff-shadow-surface-2)]">
            {entries.length}
          </span>
        </div>
        {hasRequired && (
          <div className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            <span>{headers.required}</span>
          </div>
        )}
      </div>

      <ScrollArea
        orientation="horizontal"
        className="w-full min-w-0"
        viewportClassName="scroll-fade-x"
      >
        <table className="w-full min-w-[600px] table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--ff-hairline)] bg-[var(--ff-surface-1)]/45 text-[11px] text-[var(--ff-subtle)]">
              <th scope="col" className="w-[24%] px-4 py-2.5 font-semibold">
                {headers.prop}
              </th>
              <th scope="col" className="w-[25%] px-3 py-2.5 font-semibold">
                {headers.type}
              </th>
              <th scope="col" className="w-[12%] px-3 py-2.5 font-semibold">
                {headers.defaultValue}
              </th>
              <th scope="col" className="w-[39%] px-4 py-2.5 font-semibold">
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
                  className="group/row align-top transition-colors duration-75 hover:bg-[var(--ff-hover)]/75"
                >
                  <td className="px-4 py-3">
                    <div className="inline-flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleCopyProp(entry.name)}
                        title={
                          isZh
                            ? `点击复制属性名 ${entry.name}`
                            : `Click to copy prop name "${entry.name}"`
                        }
                        className="group/prop inline-flex cursor-pointer items-center gap-1.5 rounded-[min(var(--ff-radius),6px)] bg-primary/8 px-2 py-0.5 text-left outline-none transition-colors hover:bg-primary/15 focus-visible:ring-1 focus-visible:ring-primary"
                      >
                        <code
                          className={`font-mono text-[12px] font-medium text-primary ${
                            entry.deprecated ? "line-through opacity-50" : ""
                          }`}
                        >
                          {entry.name}
                        </code>
                        {isPropCopied ? (
                          <Check className="size-3 shrink-0 text-primary" />
                        ) : (
                          <Copy className="size-2.5 shrink-0 text-primary/50 opacity-0 transition-opacity group-hover/prop:opacity-100" />
                        )}
                      </button>
                      {entry.required && (
                        <span
                          title={headers.required}
                          aria-label={headers.required}
                          className="size-1.5 rounded-full bg-primary"
                        />
                      )}
                      {entry.deprecated && (
                        <span className="rounded-[min(var(--ff-radius),5px)] bg-warning-bg px-1.5 py-0.5 font-mono text-[10px] text-warning">
                          {headers.deprecated}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-3.5 py-3">
                    {displayType.fullType ? (
                      <div className="flex flex-col items-start gap-1">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedTypes((prev) => ({ ...prev, [rowKey]: !prev[rowKey] }))
                          }
                          className="inline-flex max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-[min(var(--ff-radius),5px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-2 py-0.5 text-left font-mono text-[11px] leading-[17px] text-[var(--ff-muted)] transition-colors hover:border-[var(--ff-hairline-strong)] hover:text-[var(--ff-fg)]"
                        >
                          <span className="min-w-0 truncate">{displayType.text}</span>
                          <ChevronDown
                            className={`size-3 shrink-0 text-[var(--ff-subtle)] transition-transform duration-150 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        <div
                          className="ff-collapse w-full"
                          data-open={isExpanded ? "true" : "false"}
                        >
                          <div>
                            <code className="mt-1 block rounded-[min(var(--ff-radius),6px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-2.5 py-1.5 font-mono text-[11px] leading-[17px] break-words text-[var(--ff-fg)]">
                              {displayType.fullType}
                            </code>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <code className="block font-mono text-[11px] leading-[18px] break-words text-[var(--ff-muted)]">
                        {displayType.text}
                      </code>
                    )}
                  </td>

                  <td className="px-3.5 py-3">
                    {defaultVal ? (
                      <code className="pp-tabular-nums inline-block rounded-[min(var(--ff-radius),5px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ff-fg)]">
                        {defaultVal}
                      </code>
                    ) : (
                      <span className="text-[12px] text-[var(--ff-subtle)]">—</span>
                    )}
                  </td>

                  <td className="px-4 py-3 text-[13px] leading-[21px] text-[var(--ff-muted)]">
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
