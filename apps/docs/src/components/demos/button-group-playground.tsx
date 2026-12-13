"use client";

import { useCallback, useMemo, useState } from "react";
import { Button, ButtonGroup, type ButtonProps } from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom } from "./docs-playground";
import { buildSelectRow } from "./playground-rows";

type Orientation = "horizontal" | "vertical";
type ChildVariant = Extract<
  NonNullable<ButtonProps["variant"]>,
  "outline" | "default" | "secondary"
>;
type ChildSize = NonNullable<ButtonProps["size"]>;

const ORIENTATIONS: Orientation[] = ["horizontal", "vertical"];
// 只列分隔线 / 层叠规则有专门适配的档位：描边、实心与浅底
const VARIANTS: ChildVariant[] = ["outline", "default", "secondary"];
const SIZES: ChildSize[] = ["lg", "md", "sm"];
const LABELS = ["Day", "Week", "Month"];

function buildCode(orientation: Orientation, variant: ChildVariant, size: ChildSize) {
  const lines = LABELS.map(
    (label) => `  <Button variant="${variant}" size="${size}">${label}</Button>`
  );
  return `<ButtonGroup orientation="${orientation}">\n${lines.join("\n")}\n</ButtonGroup>`;
}

export function ButtonGroupPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [orientation, setOrientation] = useState<Orientation>("horizontal");
  const [variant, setVariant] = useState<ChildVariant>("outline");
  const [size, setSize] = useState<ChildSize>("md");
  const [popupOpen, setPopupOpen] = useState(false);

  const code = useMemo(() => buildCode(orientation, variant, size), [orientation, variant, size]);

  const handleShuffle = useCallback(() => {
    setOrientation(pickRandom(ORIENTATIONS));
    setVariant(pickRandom(VARIANTS));
    setSize(pickRandom(SIZES));
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "button-group",
        rows: [
          buildSelectRow({
            id: "orientation",
            label: "Orientation",
            value: orientation,
            options: ORIENTATIONS,
            onChange: setOrientation,
            onOpenChange: setPopupOpen,
          }),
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
        ],
      },
    ],
    [orientation, variant, size]
  );

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[orientation, variant, size]}
      popupOpen={popupOpen}
    >
      <ButtonGroup orientation={orientation}>
        {LABELS.map((label) => (
          <Button key={label} variant={variant} size={size}>
            {label}
          </Button>
        ))}
      </ButtonGroup>
    </DocsPlayground>
  );
}
