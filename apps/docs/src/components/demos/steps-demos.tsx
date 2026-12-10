"use client";

import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Button, ConfigProvider, enUS, Steps, type StepStatus } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

export function StepsPlaygroundDemo() {
  const zh = !useLocation().pathname.startsWith("/en");
  const [vertical, setVertical] = useState(false);
  const [count, setCount] = useState(6);
  const [active, setActive] = useState(0);
  const [showDescription, setShowDescription] = useState(true);
  const [showStatusLabel, setShowStatusLabel] = useState(true);
  const items = Array.from({ length: count }, (_, index) => {
    const status = index < active ? "completed" : index === active ? "inProgress" : "notStarted";
    return {
      id: String(index + 1),
      title: vertical ? "Title" : "Title Title Title Title",
      description: "This is a description",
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
        <ConfigProvider locale={enUS}>
          <Steps
            items={items}
            orientation={vertical ? "vertical" : "horizontal"}
            showDescription={showDescription}
            showStatusLabel={showStatusLabel}
          />
        </ConfigProvider>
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

const iconStates = ["inProgress", "notStarted", "completed", "incomplete", "error"] as const;
const verticalStates = ["inProgress", "completed", "notStarted", "error"] as const;
const horizontalStates = ["completed", "incomplete", "inProgress", "notStarted", "error"] as const;

export function StepsIconDemo() {
  return (
    <DemoBox
      padding="compact"
      code={'<Steps.StepIcon status="inProgress" number={1} aria-label="In Progress" />'}
    >
      <div className="grid grid-cols-2 gap-x-5 gap-y-3">
        {iconStates.map((status) => (
          <Steps.StepIcon key={status} status={status} aria-label={enUS.steps?.[status]} />
        ))}
      </div>
    </DemoBox>
  );
}

export function StepsSingleDemo() {
  const groups = [
    { orientation: "vertical", position: "middle", states: verticalStates },
    { orientation: "horizontal", position: "last", states: horizontalStates },
    { orientation: "horizontal", position: "middle", states: horizontalStates },
    { orientation: "vertical", position: "last", states: verticalStates },
  ] as const;
  return (
    <DemoBox
      padding="compact"
      code={
        '<ol>\n  <Steps.Step orientation="vertical" position="middle" item={{ id: "1", title: "Title", status: "inProgress", description: "This is a description" }} />\n</ol>'
      }
    >
      <ConfigProvider locale={enUS}>
        <div className="w-full min-w-0 space-y-5 overflow-x-auto">
          {groups.map((group) => (
            <ol
              key={group.orientation + group.position}
              data-slot="steps"
              aria-label={group.orientation + " / " + group.position}
              className="flex w-max gap-3"
            >
              {group.states.map((status: StepStatus) => {
                const item = {
                  id: status,
                  number: status === "notStarted" ? 2 : 1,
                  description: "This is a description",
                };
                return group.orientation === "vertical" && status !== "incomplete" ? (
                  <Steps.Step
                    key={status}
                    className="w-60"
                    orientation="vertical"
                    position={group.position}
                    item={{ ...item, status, title: "Title" }}
                  />
                ) : (
                  <Steps.Step
                    key={status}
                    className="w-[239px] flex-none"
                    orientation="horizontal"
                    position={group.position}
                    item={{ ...item, status, title: "Title Title Title Title" }}
                  />
                );
              })}
            </ol>
          ))}
        </div>
      </ConfigProvider>
    </DemoBox>
  );
}
