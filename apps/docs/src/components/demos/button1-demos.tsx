"use client";

import { useState } from "react";
import { Button1, IconSlot, type Button1Variant, type Button1Size } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const variants: Button1Variant[] = ["primary", "secondary", "dashed", "text", "filled", "link"];
const sizes: Button1Size[] = ["xl", "lg", "md", "sm"];

export function Button1Demo() {
  const titles = ["Search", "Reset", "Add filter", "Cancel", "Export", "View details"];
  const query = titles[0]!;
  const [state, setState] = useState("default");
  const [previewSize, setPreviewSize] = useState<Button1Size>("lg");
  const [busy, setBusy] = useState(false);
  const [calls, setCalls] = useState(0);
  return (
    <div className="flex flex-col gap-6">
      <DemoBox
        code={variants
          .map(
            (variant, i) =>
              `<Button1 variant="${variant}" size="${previewSize}"${state === "default" ? "" : " " + state}>${titles[i]}</Button1>`
          )
          .join("\n")}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-4 text-pp-sm text-normal">
            <label>
              Size{" "}
              <select
                value={previewSize}
                onChange={(e) => setPreviewSize(e.target.value as Button1Size)}
              >
                {sizes.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              State{" "}
              <select value={state} onChange={(e) => setState(e.target.value)}>
                <option value="default">Default</option>
                <option value="disabled">Disabled</option>
                <option value="loading">Loading</option>
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-start gap-3">
            {variants.map((variant, i) => (
              <div key={variant} className="grid justify-items-start gap-2">
                <span className="text-pp-sm text-normal">{variant}</span>
                <Button1
                  variant={variant}
                  size={previewSize}
                  disabled={state === "disabled"}
                  loading={state === "loading"}
                >
                  {titles[i]!}
                </Button1>
              </div>
            ))}
          </div>
        </div>
      </DemoBox>
      <DemoBox
        code={
          '<Button1 size="xl">' +
          query +
          '</Button1>\n<Button1 size="lg">' +
          query +
          '</Button1>\n<Button1 size="md">' +
          query +
          '</Button1>\n<Button1 size="sm">' +
          query +
          "</Button1>"
        }
      >
        <div className="flex flex-wrap items-end gap-4">
          {sizes.map((size, i) => (
            <div key={size} className="grid justify-items-start gap-2">
              <span className="text-pp-sm text-normal">
                {size} · {[48, 40, 34, 24][i]}px
              </span>
              <Button1 size={size}>{query}</Button1>
            </div>
          ))}
        </div>
      </DemoBox>
      <DemoBox
        code={
          '<Button1 leadingIcon={<IconSlot name="search" />}>' +
          query +
          '</Button1>\n<Button1 className="w-39">' +
          "Search all transaction details" +
          "</Button1>"
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button1>Search all transactions</Button1>
          <Button1 leadingIcon={<IconSlot name="search" />}>{query}</Button1>
          <Button1 className="w-39">Search all transaction details</Button1>
        </div>
      </DemoBox>
      <DemoBox
        code={"<Button1 disabled>" + query + "</Button1>\n<Button1 loading>" + query + "</Button1>"}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button1 disabled>{query}</Button1>
          <Button1 loading>{query}</Button1>
          <Button1
            loading={busy}
            onClick={() => {
              setCalls((n) => n + 1);
              setBusy(true);
            }}
          >
            Submit query
          </Button1>
          <Button1 variant="secondary" disabled={!busy} onClick={() => setBusy(false)}>
            Finish loading
          </Button1>
          <output className="text-pp-sm text-normal">Submissions · {calls}</output>
        </div>
      </DemoBox>
    </div>
  );
}
