"use client";

import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  Button,
  type AlertAppearance,
  type AlertSize,
  type AlertVariant,
} from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

const VARIANTS: AlertVariant[] = ["default", "info", "success", "warning", "error"];
const APPEARANCES: AlertAppearance[] = ["soft", "solid"];
const SIZES: AlertSize[] = ["sm", "md"];

const TITLE = "本月账单已生成";
const DESCRIPTION = "请在 10 日前完成还款，逾期将产生滞纳金。";

function buildCode({
  variant,
  appearance,
  size,
  closable,
  description,
}: {
  variant: AlertVariant;
  appearance: AlertAppearance;
  size: AlertSize;
  closable: boolean;
  description: boolean;
}) {
  const attrs = [`variant="${variant}"`, `appearance="${appearance}"`, `size="${size}"`];
  if (closable) attrs.push("closable");
  attrs.push(`title="${TITLE}"`);
  if (description) attrs.push(`description="${DESCRIPTION}"`);
  return `<Alert\n${attrs.map((attr) => `  ${attr}`).join("\n")}\n/>`;
}

export function AlertPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [variant, setVariant] = useState<AlertVariant>("info");
  const [appearance, setAppearance] = useState<AlertAppearance>("soft");
  const [size, setSize] = useState<AlertSize>("md");
  const [closable, setClosable] = useState(false);
  const [description, setDescription] = useState(true);
  const [open, setOpen] = useState(true);
  const [popupOpen, setPopupOpen] = useState(false);

  const code = useMemo(
    () => buildCode({ variant, appearance, size, closable, description }),
    [variant, appearance, size, closable, description]
  );

  const handleShuffle = useCallback(() => {
    setVariant(pickRandom(VARIANTS));
    setAppearance(pickRandom(APPEARANCES));
    setSize(pickRandom(SIZES));
    setClosable(pickRandomBool());
    setDescription(pickRandomBool(0.6));
    setOpen(true);
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "alert",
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
            id: "appearance",
            label: "Appearance",
            value: appearance,
            options: APPEARANCES,
            onChange: setAppearance,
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
            id: "description",
            label: "Description",
            checked: description,
            onChange: setDescription,
          }),
          buildToggleRow({
            id: "closable",
            label: "Closable",
            checked: closable,
            onChange: (next) => {
              setClosable(next);
              // 关闭按钮消失后无法再手动打开，切换时一并复位显隐
              setOpen(true);
            },
          }),
        ],
      },
    ],
    [variant, appearance, size, description, closable]
  );

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[variant, appearance, size, closable, description]}
      popupOpen={popupOpen}
      minHeightClass="min-h-[200px]"
    >
      <div className="flex w-full max-w-xl flex-col items-start gap-3">
        <Alert
          variant={variant}
          appearance={appearance}
          size={size}
          closable={closable}
          open={open}
          onOpenChange={setOpen}
          title={TITLE}
          description={description ? DESCRIPTION : undefined}
        />
        {!open ? (
          <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
            重新打开提示
          </Button>
        ) : null}
      </div>
    </DocsPlayground>
  );
}
