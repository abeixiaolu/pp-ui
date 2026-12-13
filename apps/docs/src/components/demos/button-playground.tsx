"use client";

import { useCallback, useMemo, useState } from "react";
import { Button, type ButtonProps } from "@palmpay/ui";
import { PlusIcon } from "@palmpay/icons";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

type ButtonVariant = NonNullable<ButtonProps["variant"]>;
type ButtonSize = NonNullable<ButtonProps["size"]>;

const VARIANTS: ButtonVariant[] = ["default", "secondary", "outline", "ghost", "error", "link"];
const SIZES: ButtonSize[] = ["lg", "md", "sm"];

function buildCode({
  variant,
  size,
  loading,
  disabled,
  block,
  icon,
}: {
  variant: ButtonVariant;
  size: ButtonSize;
  loading: boolean;
  disabled: boolean;
  block: boolean;
  icon: boolean;
}) {
  const attrs = [`variant="${variant}"`, `size="${size}"`];
  if (loading) attrs.push("loading");
  if (disabled) attrs.push("disabled");
  if (block) attrs.push("block");

  const open = `<Button ${attrs.join(" ")}>`;
  if (!icon) return `${open}Save</Button>`;
  return `${open}\n  <PlusIcon data-icon="inline-start" />\n  Save\n</Button>`;
}

export function ButtonPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [variant, setVariant] = useState<ButtonVariant>("default");
  const [size, setSize] = useState<ButtonSize>("md");
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [block, setBlock] = useState(false);
  const [icon, setIcon] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);

  const code = useMemo(
    () => buildCode({ variant, size, loading, disabled, block, icon }),
    [variant, size, loading, disabled, block, icon]
  );

  const handleShuffle = useCallback(() => {
    const nextLoading = pickRandomBool();
    setVariant(pickRandom(VARIANTS));
    setSize(pickRandom(SIZES));
    setLoading(nextLoading);
    // loading 已不可操作，避免与 disabled 叠加成无差别组合
    setDisabled(!nextLoading && pickRandomBool());
    setBlock(pickRandomBool());
    setIcon(pickRandomBool(0.5));
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "button",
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
          buildToggleRow({ id: "icon", label: "Icon", checked: icon, onChange: setIcon }),
          buildToggleRow({
            id: "loading",
            label: "Loading",
            checked: loading,
            onChange: setLoading,
          }),
          buildToggleRow({
            id: "disabled",
            label: "Disabled",
            checked: disabled,
            onChange: setDisabled,
          }),
          buildToggleRow({ id: "block", label: "Block", checked: block, onChange: setBlock }),
        ],
      },
    ],
    [variant, size, icon, loading, disabled, block]
  );

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[variant, size, loading, disabled, block, icon]}
      popupOpen={popupOpen}
    >
      <div className={block ? "w-72" : undefined}>
        <Button variant={variant} size={size} loading={loading} disabled={disabled} block={block}>
          {icon ? <PlusIcon data-icon="inline-start" /> : null}
          Save
        </Button>
      </div>
    </DocsPlayground>
  );
}
