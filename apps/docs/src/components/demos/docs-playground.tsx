"use client";

import { useEffect, useRef, type DependencyList, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { DemoBox } from "@/components/demo-box";
import {
  PlaygroundMenu,
  PlaygroundPanel,
  type PlaygroundSection,
} from "@/components/property-rail";
import { useDocsSettings } from "@/lib/docs-settings";
import { useRightRailNode } from "@/lib/right-rail";
import { useIsWide, useMounted } from "@/lib/use-is-wide";

export function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

/** 约 30% 概率为 true，Shuffle 布尔态默认偏低 */
export function pickRandomBool(probability = 0.3): boolean {
  return Math.random() < probability;
}

export function DocsPlayground({
  code,
  locale,
  sections,
  onShuffle,
  children,
  minHeightClass = "min-h-[280px]",
  title = "Playground",
  focusDeps,
  popupOpen,
}: {
  code: string;
  locale?: "zh" | "en";
  sections: PlaygroundSection[];
  onShuffle?: () => void;
  children: ReactNode;
  minHeightClass?: string;
  title?: ReactNode;
  /** 变更后滚回预览并 focus；通常传核心 props 列表 */
  focusDeps: DependencyList;
  popupOpen?: boolean;
}) {
  const railNode = useRightRailNode();
  const { rightRailOpen } = useDocsSettings();
  const isWide = useIsWide();
  const mounted = useMounted();
  const demoRef = useRef<HTMLDivElement>(null);
  const skipDemoScroll = useRef(true);

  useEffect(() => {
    if (skipDemoScroll.current) {
      skipDemoScroll.current = false;
      return;
    }
    const node = demoRef.current;
    if (!node) return;
    node.scrollIntoView({ behavior: "smooth", block: "center" });
    node.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 由调用方显式传入 focusDeps
  }, focusDeps);

  const panel = (
    <PlaygroundPanel
      title={title}
      sections={sections}
      onShuffle={onShuffle}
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
        minHeightClass={minHeightClass}
        playground={
          <PlaygroundMenu label="Playground">
            <PlaygroundPanel
              title={title}
              sections={sections}
              onShuffle={onShuffle}
              spacing="none"
            />
          </PlaygroundMenu>
        }
      >
        {children}
      </DemoBox>

      {useRail ? createPortal(panel, railNode) : null}
      {mounted && !useRail ? <div className="playground-inline mt-3 -mx-0">{panel}</div> : null}
    </div>
  );
}
