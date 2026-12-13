"use client";

import { useCallback, useState } from "react";
import { Accordion, type AccordionSize, type AccordionVariant } from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

const VARIANTS: AccordionVariant[] = ["default", "bordered", "card"];
const SIZES: AccordionSize[] = ["sm", "md", "lg"];

const ITEMS = [
  {
    key: "basic",
    label: "基础信息",
    description: "商户名称、联系人与手机号",
    children: "姓名、手机号、邮箱等字段可放在此分组。",
  },
  {
    key: "settle",
    label: "结算配置",
    description: "费率、周期与账户",
    children: "费率、结算周期、账户信息等。",
  },
  {
    key: "risk",
    label: "风控规则",
    description: "限额与告警策略",
    children: "限额、黑名单与告警策略。",
  },
];

function buildCode({
  variant,
  size,
  multiple,
}: {
  variant: AccordionVariant;
  size: AccordionSize;
  multiple: boolean;
}) {
  const defaultValue = multiple ? '["basic", "settle"]' : '["basic"]';
  const attrs = [
    `  variant="${variant}"`,
    `  size="${size}"`,
    ...(multiple ? ["  multiple"] : ["  collapsible"]),
    `  defaultValue={${defaultValue}}`,
  ];

  return `<Accordion
${attrs.join("\n")}
  items={[
    { key: "basic", label: "基础信息", description: "商户名称、联系人与手机号", children: "…" },
    { key: "settle", label: "结算配置", description: "费率、周期与账户", children: "…" },
    { key: "risk", label: "风控规则", description: "限额与告警策略", children: "…" },
  ]}
/>`;
}

export function AccordionPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [variant, setVariant] = useState<AccordionVariant>("bordered");
  const [size, setSize] = useState<AccordionSize>("md");
  const [multiple, setMultiple] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);

  const handleShuffle = useCallback(() => {
    setVariant(pickRandom(VARIANTS));
    setSize(pickRandom(SIZES));
    setMultiple(pickRandomBool(0.5));
  }, []);

  const sections: PlaygroundSection[] = [
    {
      id: "accordion",
      rows: [
        buildSelectRow({
          id: "variant",
          label: "Variant",
          value: variant,
          options: VARIANTS,
          onChange: setVariant,
          onOpenChange: setPopupOpen,
        }),
        buildSelectRow({
          id: "size",
          label: "Size",
          value: size,
          options: SIZES,
          onChange: setSize,
          onOpenChange: setPopupOpen,
        }),
        buildToggleRow({
          id: "multiple",
          label: "Multiple",
          checked: multiple,
          onChange: setMultiple,
        }),
      ],
    },
  ];

  return (
    <DocsPlayground
      code={buildCode({ variant, size, multiple })}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[variant, size, multiple]}
      popupOpen={popupOpen}
      minHeightClass="min-h-[320px]"
    >
      {/* 单选 / 多选的展开值结构不同，切换时用 key 重置非受控状态 */}
      <Accordion
        key={multiple ? "multiple" : "single"}
        variant={variant}
        size={size}
        multiple={multiple}
        collapsible={!multiple}
        defaultValue={multiple ? ["basic", "settle"] : ["basic"]}
        items={ITEMS}
        className="w-full max-w-md"
      />
    </DocsPlayground>
  );
}
