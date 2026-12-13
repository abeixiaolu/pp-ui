"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  RadioGroup,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type RadioGroupOrientation,
  type RadioGroupSize,
  type RadioGroupVariant,
  type RadioOption,
} from "@palmpay/ui";
import { DemoBox } from "@/components/demo-box";
import {
  ControlRow,
  PlaygroundMenu,
  PlaygroundPanel,
  RAIL_SELECT_TRIGGER_CLASS,
  ToggleRow,
  type PlaygroundSection,
} from "@/components/property-rail";
import { useDocsSettings } from "@/lib/docs-settings";
import { useRightRailNode } from "@/lib/right-rail";
import { useIsWide, useMounted } from "@/lib/use-is-wide";

const VARIANTS: RadioGroupVariant[] = ["default", "button", "card"];
const SIZES: RadioGroupSize[] = ["sm", "md", "lg"];
const ORIENTATIONS: RadioGroupOrientation[] = ["vertical", "horizontal"];

const PLAN_OPTIONS: RadioOption[] = [
  { value: "basic", label: "基础版", description: "适合小型商户，包含基础对账与结算。" },
  { value: "pro", label: "专业版", description: "支持多门店、分账与经营分析。" },
  { value: "enterprise", label: "企业版", description: "专属通道、专属服务经理与定制报表。" },
];

function buildOptionsCode(variant: RadioGroupVariant) {
  const lines = PLAN_OPTIONS.map((option) => {
    if (variant === "card") {
      return `    { value: "${option.value}", label: "${option.label}", description: "${option.description}" },`;
    }
    return `    { value: "${option.value}", label: "${option.label}" },`;
  });
  return `options={[\n${lines.join("\n")}\n  ]}`;
}

function buildCode({
  variant,
  size,
  orientation,
  disabled,
  invalid,
}: {
  variant: RadioGroupVariant;
  size: RadioGroupSize;
  orientation: RadioGroupOrientation;
  disabled: boolean;
  invalid: boolean;
}) {
  const attrs = [
    `  variant="${variant}"`,
    `  size="${size}"`,
    `  orientation="${orientation}"`,
    "  value={value}",
    "  onValueChange={setValue}",
    '  name="plan"',
    "  required",
  ];
  if (disabled) attrs.push("  disabled");
  if (invalid) attrs.push('  aria-invalid="true"');

  return `const [value, setValue] = useState("pro");

<RadioGroup
${attrs.join("\n")}
  ${buildOptionsCode(variant)}
/>`;
}

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

export function RadioGroupPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [variant, setVariant] = useState<RadioGroupVariant>("default");
  const [size, setSize] = useState<RadioGroupSize>("md");
  const [orientation, setOrientation] = useState<RadioGroupOrientation>("vertical");
  const [disabled, setDisabled] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [value, setValue] = useState("pro");
  const [popupOpen, setPopupOpen] = useState(false);

  const railNode = useRightRailNode();
  const { rightRailOpen } = useDocsSettings();
  const isWide = useIsWide();
  const mounted = useMounted();
  const demoRef = useRef<HTMLDivElement>(null);
  const skipDemoScroll = useRef(true);

  const code = useMemo(
    () => buildCode({ variant, size, orientation, disabled, invalid }),
    [variant, size, orientation, disabled, invalid]
  );

  // 右侧栏改 playground 参数后，把 demo 滚回居中并 focus（带 outline）
  useEffect(() => {
    if (skipDemoScroll.current) {
      skipDemoScroll.current = false;
      return;
    }
    const node = demoRef.current;
    if (!node) return;
    node.scrollIntoView({ behavior: "smooth", block: "center" });
    // 程序化 focus 走 :focus，不依赖 :focus-visible
    node.focus({ preventScroll: true });
  }, [variant, size, orientation, disabled, invalid]);

  const options = useMemo(
    () =>
      variant === "card"
        ? PLAN_OPTIONS
        : PLAN_OPTIONS.map(({ value: optionValue, label }) => ({ value: optionValue, label })),
    [variant]
  );

  const handleShuffle = useCallback(() => {
    setVariant(pickRandom(VARIANTS));
    setSize(pickRandom(SIZES));
    setOrientation(pickRandom(ORIENTATIONS));
    setDisabled(Math.random() > 0.7);
    setInvalid(Math.random() > 0.7);
  }, []);

  const variantItems = useMemo(
    () => VARIANTS.map((item) => ({ value: item, label: item })),
    []
  );
  const sizeItems = useMemo(() => SIZES.map((item) => ({ value: item, label: item })), []);
  const orientationItems = useMemo(
    () => ORIENTATIONS.map((item) => ({ value: item, label: item })),
    []
  );

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "radio",
        rows: [
          {
            id: "variant",
            label: "Variant",
            valueText: variant,
            render: () => (
              <ControlRow label="Variant">
                <Select
                  items={variantItems}
                  value={variant}
                  onOpenChange={setPopupOpen}
                  onValueChange={(next) => {
                    if (next) setVariant(next as RadioGroupVariant);
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label="Variant"
                    className={RAIL_SELECT_TRIGGER_CLASS}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end" alignItemWithTrigger={false}>
                    {VARIANTS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </ControlRow>
            ),
          },
          {
            id: "size",
            label: "Size",
            valueText: size,
            render: () => (
              <ControlRow label="Size">
                <Select
                  items={sizeItems}
                  value={size}
                  onOpenChange={setPopupOpen}
                  onValueChange={(next) => {
                    if (next) setSize(next as RadioGroupSize);
                  }}
                >
                  <SelectTrigger size="sm" aria-label="Size" className={RAIL_SELECT_TRIGGER_CLASS}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end" alignItemWithTrigger={false}>
                    {SIZES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </ControlRow>
            ),
          },
          {
            id: "orientation",
            label: "Orientation",
            valueText: orientation,
            render: () => (
              <ControlRow label="Orientation">
                <Select
                  items={orientationItems}
                  value={orientation}
                  onOpenChange={setPopupOpen}
                  onValueChange={(next) => {
                    if (next) setOrientation(next as RadioGroupOrientation);
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label="Orientation"
                    className={RAIL_SELECT_TRIGGER_CLASS}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end" alignItemWithTrigger={false}>
                    {ORIENTATIONS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </ControlRow>
            ),
          },
          {
            id: "disabled",
            label: "Disabled",
            valueText: String(disabled),
            render: () => (
              <ToggleRow
                label="Disabled"
                checked={disabled}
                onCheckedChange={setDisabled}
                aria-label="Disabled"
              />
            ),
          },
          {
            id: "invalid",
            label: "Invalid",
            valueText: String(invalid),
            render: () => (
              <ToggleRow
                label="Invalid"
                checked={invalid}
                onCheckedChange={setInvalid}
                aria-label="Invalid"
              />
            ),
          },
        ],
      },
    ],
    [
      disabled,
      invalid,
      orientation,
      orientationItems,
      size,
      sizeItems,
      variant,
      variantItems,
    ]
  );

  const panel = (
    <PlaygroundPanel
      title="Playground variant"
      sections={sections}
      onShuffle={handleShuffle}
      spacing={isWide && rightRailOpen ? "playground" : "none"}
      popupOpen={popupOpen}
    />
  );

  const useRail = mounted && isWide && rightRailOpen && railNode;

  return (
    <div
      ref={demoRef}
      tabIndex={-1}
      className="rounded-(--ff-radius-frame) outline-none focus:ring-3 focus:ring-primary/50"
    >
      <DemoBox
        code={code}
        locale={locale}
        minHeightClass="min-h-[280px]"
        playground={
          <PlaygroundMenu label="Playground">
            <PlaygroundPanel
              title="Playground variant"
              sections={sections}
              onShuffle={handleShuffle}
              spacing="none"
            />
          </PlaygroundMenu>
        }
      >
        <RadioGroup
          variant={variant}
          size={size}
          orientation={orientation}
          disabled={disabled}
          aria-invalid={invalid ? "true" : undefined}
          value={value}
          onValueChange={(next) => setValue(next as string)}
          name="plan"
          required
          options={options}
          aria-label="Plan"
          className={variant === "card" ? "w-72" : "w-fit"}
        />
      </DemoBox>

      {useRail ? createPortal(panel, railNode) : null}
      {mounted && !useRail ? (
        <div className="playground-inline mt-3 -mx-0">{panel}</div>
      ) : null}
    </div>
  );
}
