"use client";

import { useCallback, useMemo, useState } from "react";
import { Button, Tooltip, type TooltipSide } from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

const SIDES: TooltipSide[] = ["top", "right", "bottom", "left"];
const SIDE_OFFSETS = ["0", "4", "8", "12", "16"] as const;
const DELAYS = ["0", "200", "500", "1000"] as const;
const FOLLOW = ["none", "x", "y"] as const;

type Follow = (typeof FOLLOW)[number];

function buildCode({
  side,
  sideOffset,
  delay,
  follow,
  hoverable,
  forceOpen,
  shortcut,
}: {
  side: TooltipSide;
  sideOffset: string;
  delay: string;
  follow: Follow;
  hoverable: boolean;
  forceOpen: boolean;
  shortcut: boolean;
}) {
  const attrs = [`content="提示内容"`];
  if (side !== "top") attrs.push(`side="${side}"`);
  if (sideOffset !== "8") attrs.push(`sideOffset={${sideOffset}}`);
  if (delay !== "200") attrs.push(`delayDuration={${delay}}`);
  if (!hoverable) attrs.push("hoverable={false}");
  if (follow !== "none") attrs.push(`followCursor="${follow}"`);
  if (forceOpen) attrs.push("forceOpen");
  if (shortcut) attrs.push(`shortcut="⌘K"`);
  return `<Tooltip ${attrs.join(" ")}>\n  <Button variant="outline">Hover me</Button>\n</Tooltip>`;
}

export function TooltipPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [side, setSide] = useState<TooltipSide>("top");
  const [sideOffset, setSideOffset] = useState<string>("8");
  const [delay, setDelay] = useState<string>("200");
  const [follow, setFollow] = useState<Follow>("none");
  const [hoverable, setHoverable] = useState(true);
  const [forceOpen, setForceOpen] = useState(false);
  const [shortcut, setShortcut] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);

  const code = useMemo(
    () => buildCode({ side, sideOffset, delay, follow, hoverable, forceOpen, shortcut }),
    [side, sideOffset, delay, follow, hoverable, forceOpen, shortcut]
  );

  const handleShuffle = useCallback(() => {
    setSide(SIDES[Math.floor(Math.random() * SIDES.length)]!);
    setSideOffset(SIDE_OFFSETS[Math.floor(Math.random() * SIDE_OFFSETS.length)]!);
    setDelay(DELAYS[Math.floor(Math.random() * DELAYS.length)]!);
    setFollow(FOLLOW[Math.floor(Math.random() * FOLLOW.length)]!);
    setHoverable(Math.random() > 0.3);
    setForceOpen(false);
    setShortcut(Math.random() > 0.5);
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "tooltip",
        rows: [
          buildSelectRow({
            id: "side",
            label: "Side",
            value: side,
            options: SIDES,
            onChange: setSide,
            onOpenChange: setPopupOpen,
          }),
          buildSelectRow({
            id: "side-offset",
            label: "Side offset",
            value: sideOffset,
            options: SIDE_OFFSETS,
            onChange: setSideOffset,
            onOpenChange: setPopupOpen,
          }),
          buildSelectRow({
            id: "delay",
            label: "Delay (ms)",
            value: delay,
            options: DELAYS,
            onChange: setDelay,
            onOpenChange: setPopupOpen,
          }),
          buildSelectRow({
            id: "follow-cursor",
            label: "Follow cursor",
            value: follow,
            options: FOLLOW,
            onChange: setFollow,
            onOpenChange: setPopupOpen,
          }),
          buildToggleRow({
            id: "hoverable",
            label: "Hoverable",
            checked: hoverable,
            onChange: setHoverable,
          }),
          buildToggleRow({
            id: "shortcut",
            label: "Shortcut",
            checked: shortcut,
            onChange: setShortcut,
          }),
          buildToggleRow({
            id: "force-open",
            label: "Force open",
            checked: forceOpen,
            onChange: setForceOpen,
          }),
        ],
      },
    ],
    [side, sideOffset, delay, follow, hoverable, shortcut, forceOpen]
  );

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[side, sideOffset, delay, follow, hoverable, forceOpen, shortcut]}
      popupOpen={popupOpen}
    >
      <Tooltip
        content="提示内容"
        side={side}
        sideOffset={Number(sideOffset)}
        delayDuration={Number(delay)}
        followCursor={follow === "none" ? undefined : follow}
        hoverable={hoverable}
        forceOpen={forceOpen || undefined}
        shortcut={shortcut ? "⌘K" : undefined}
      >
        <Button variant="outline">Hover me</Button>
      </Tooltip>
    </DocsPlayground>
  );
}
