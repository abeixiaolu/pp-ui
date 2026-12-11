import { Accordion } from "@palmpay/ui";

export default function AccordionBasicDemo() {
  return (
    <div className="w-full max-w-md">
      {
        // demo-code-start
        <Accordion
          collapsible
          defaultValue={["basic"]}
          items={[
            {
              key: "basic",
              label: "什么是 Accordion？",
              children: "用于将长内容分区折叠，适合表单分组与配置面板。",
            },
            {
              key: "multi",
              label: "如何开启多选？",
              children: "将 multiple 设为 true，可同时展开多个面板。",
            },
            {
              key: "a11y",
              label: "是否支持无障碍？",
              children: "基于 Base UI，支持键盘聚焦与 aria-expanded。",
            },
          ]}
        />
        // demo-code-end
      }
    </div>
  );
}
