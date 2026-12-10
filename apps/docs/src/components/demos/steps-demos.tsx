"use client";

import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Button, Steps, type StepItem, type StepStatus } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const stages = [
  [
    "company",
    "企业资料",
    "填写企业名称及行业",
    "Corporate info",
    "Enter the registered name and industry",
  ],
  ["directors", "董事信息", "至少添加一位董事", "Directors", "Add at least one director"],
  ["owners", "股东信息", "核对股东持股比例", "Shareholders", "Check each ownership share"],
  ["pin", "支付密码", "设置六位支付密码", "Payment PIN", "Set a six-digit payment PIN"],
  ["review", "核对资料", "确认已提交的资料", "Review", "Check the application details"],
  ["submit", "提交申请", "发送并等待审核", "Submit", "Send the application for review"],
] as const;

export function StepsPlaygroundDemo() {
  const zh = !useLocation().pathname.startsWith("/en");
  const [vertical, setVertical] = useState(false);
  const [count, setCount] = useState(3);
  const [active, setActive] = useState(1);
  const [showDescription, setShowDescription] = useState(true);
  const [showStatusLabel, setShowStatusLabel] = useState(true);
  const items = stages.slice(0, count).map(([id, titleZh, descZh, titleEn, descEn], index) => {
    const status = index < active ? "completed" : index === active ? "inProgress" : "notStarted";
    return {
      id,
      title: zh ? titleZh : titleEn,
      description: zh ? descZh : descEn,
      status,
    } as const;
  });
  const code =
    'import { Steps } from "@palmpay/ui";\n\n<Steps\n  orientation="' +
    (vertical ? "vertical" : "horizontal") +
    '"\n  showDescription={' +
    showDescription +
    "}" +
    (vertical ? "\n  showStatusLabel={" + showStatusLabel + "}" : "") +
    "\n  items={" +
    JSON.stringify(items, null, 2) +
    "}\n/>";
  return (
    <DemoBox code={code} padding="compact">
      <div className="flex w-full min-w-0 flex-col gap-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-pp-sm text-normal">
          <label>
            {zh ? "方向" : "Direction"}{" "}
            <select
              value={vertical ? "vertical" : "horizontal"}
              onChange={(e) => setVertical(e.target.value === "vertical")}
            >
              <option value="horizontal">{zh ? "横向" : "Horizontal"}</option>
              <option value="vertical">{zh ? "纵向" : "Vertical"}</option>
            </select>
          </label>
          <label>
            {zh ? "步数" : "Steps"}{" "}
            <select
              value={count}
              onChange={(e) => {
                const value = Number(e.target.value);
                setCount(value);
                setActive(Math.min(active, value - 1));
              }}
            >
              {[2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={showDescription}
              onChange={(e) => setShowDescription(e.target.checked)}
            />{" "}
            {zh ? "辅助说明" : "Descriptions"}
          </label>
          {vertical && (
            <label>
              <input
                type="checkbox"
                checked={showStatusLabel}
                onChange={(e) => setShowStatusLabel(e.target.checked)}
              />{" "}
              {zh ? "状态标签" : "Status labels"}
            </label>
          )}
        </div>
        <Steps
          items={items}
          orientation={vertical ? "vertical" : "horizontal"}
          showDescription={showDescription}
          showStatusLabel={showStatusLabel}
        />
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={active === 0}
            onClick={() => setActive(active - 1)}
          >
            {zh ? "上一步" : "Previous"}
          </Button>
          <Button size="sm" disabled={active === count - 1} onClick={() => setActive(active + 1)}>
            {zh ? "下一步" : "Next"}
          </Button>
        </div>
      </div>
    </DemoBox>
  );
}

export function StepsStatesDemo() {
  const zh = !useLocation().pathname.startsWith("/en");
  const examples: readonly [StepStatus, string, string][] = [
    ["completed", "已完成", "Completed"],
    ["inProgress", "进行中", "In Progress"],
    ["notStarted", "未开始", "Not Started"],
    ["error", "错误", "Failed"],
    ["incomplete", "未完成", "Incomplete"],
  ];
  const items: StepItem[] = examples.map(([status, chinese, english]) => ({
    id: status,
    title: zh ? chinese : english,
    status,
  }));
  return (
    <DemoBox padding="compact">
      <div className="w-full min-w-0">
        <Steps aria-label={zh ? "五种状态示例" : "Five example states"} items={items} />
      </div>
    </DemoBox>
  );
}
