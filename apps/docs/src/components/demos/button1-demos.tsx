"use client";

import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Button1, IconSlot, type Button1Variant, type Button1Size } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const variants: Button1Variant[] = ["primary", "secondary", "dashed", "text", "filled", "link"];
const sizes: Button1Size[] = ["xl", "lg", "md", "sm"];

export function Button1Demo() {
  const zh = !useLocation().pathname.startsWith("/en");
  const titles = zh
    ? ["查询", "重置", "添加条件", "取消", "导出", "查看详情"]
    : ["Search", "Reset", "Add filter", "Cancel", "Export", "View details"];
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
              {zh ? "尺寸" : "Size"}{" "}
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
              {zh ? "状态" : "State"}{" "}
              <select value={state} onChange={(e) => setState(e.target.value)}>
                <option value="default">{zh ? "默认" : "Default"}</option>
                <option value="disabled">{zh ? "禁用" : "Disabled"}</option>
                <option value="loading">{zh ? "加载" : "Loading"}</option>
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
          (zh ? "查询全部交易明细记录" : "Search all transaction details") +
          "</Button1>"
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button1>{zh ? "查询全部交易" : "Search all transactions"}</Button1>
          <Button1 leadingIcon={<IconSlot name="search" />}>{query}</Button1>
          <Button1 className="w-39">
            {zh ? "查询全部交易明细记录" : "Search all transaction details"}
          </Button1>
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
            {zh ? "提交查询" : "Submit query"}
          </Button1>
          <Button1 variant="secondary" disabled={!busy} onClick={() => setBusy(false)}>
            {zh ? "结束加载" : "Finish loading"}
          </Button1>
          <output className="text-pp-sm text-normal">
            {zh ? "提交次数" : "Submissions"} · {calls}
          </output>
        </div>
      </DemoBox>
    </div>
  );
}
