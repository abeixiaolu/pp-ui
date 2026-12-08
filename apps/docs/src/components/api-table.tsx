import type { ReactNode } from "react";
import type { DocEntry } from "fumadocs-typescript";
import {
  API_TABLE_HEADERS,
  resolvePropDefault,
  resolvePropDescription,
  type ApiLocale,
} from "@/lib/api-i18n";
import { typeGenerator } from "@/lib/type-generator";

export interface ApiTableProps {
  path?: string;
  name?: string;
  type?: string;
  lang?: string;
}

function formatDisplayType(entry: DocEntry): { text: string; fullType?: string } {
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
          className="mx-0.5 rounded bg-fill-normal px-1.5 py-0.5 font-mono text-[12px] text-main"
        >
          {segment.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{segment}</span>;
  });
}

export async function ApiTable({ path, name, type, lang = "zh" }: ApiTableProps) {
  const locale: ApiLocale = lang === "en" ? "en" : "zh";
  const headers = API_TABLE_HEADERS[locale];

  const docs = await typeGenerator.generateTypeTable({ path, name, type });
  const entries = docs.flatMap((doc) =>
    doc.entries.map((entry) => ({
      docName: doc.name,
      entry,
    }))
  );

  if (entries.length === 0) {
    return (
      <div className="not-prose my-5 rounded-xl border border-edge-disable bg-container px-4 py-6 text-center text-sm text-assist">
        {headers.empty}
      </div>
    );
  }

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-edge-disable bg-container shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-edge-disable bg-fill-disable/80 text-xs font-semibold tracking-wide text-assist">
              <th scope="col" className="w-[18%] px-4 py-3 whitespace-nowrap">
                {headers.prop}
              </th>
              <th scope="col" className="w-[28%] px-4 py-3 whitespace-nowrap">
                {headers.type}
              </th>
              <th scope="col" className="w-[14%] px-4 py-3 whitespace-nowrap">
                {headers.defaultValue}
              </th>
              <th scope="col" className="w-[40%] px-4 py-3">
                {headers.description}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-edge-disable/80">
            {entries.map(({ docName, entry }) => {
              const displayType = formatDisplayType(entry);
              const defaultVal = resolvePropDefault(entry);
              const description = resolvePropDescription(entry, locale, docName);

              return (
                <tr
                  key={`${docName}-${entry.name}`}
                  id={`api-${entry.name}`}
                  className="align-top transition-colors hover:bg-fill-disable/50"
                >
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <code
                        className={`inline-flex items-center rounded-md border border-primary/15 bg-primary-bg/70 px-2 py-0.5 font-mono text-[12.5px] font-medium text-primary ${
                          entry.deprecated ? "line-through opacity-60" : ""
                        }`}
                      >
                        {entry.name}
                      </code>
                      {entry.required && (
                        <span
                          title={headers.required}
                          aria-label={headers.required}
                          className="text-xs font-bold text-error"
                        >
                          *
                        </span>
                      )}
                      {entry.deprecated && (
                        <span className="rounded bg-warning-bg px-1.5 py-0.5 text-[11px] font-medium text-warning">
                          {headers.deprecated}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <code
                      title={displayType.fullType}
                      className="inline-block max-w-full rounded-md border border-edge-disable/80 bg-fill-normal/80 px-2 py-0.5 font-mono text-[12px] leading-relaxed break-words text-normal"
                    >
                      {displayType.text}
                    </code>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {defaultVal ? (
                      <code className="inline-block rounded-md bg-fill-normal px-2 py-0.5 font-mono text-[12px] text-main">
                        {defaultVal}
                      </code>
                    ) : (
                      <span className="text-disable">—</span>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-[13.5px] leading-relaxed text-normal">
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
