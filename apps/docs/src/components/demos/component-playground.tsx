import { DemoBox } from "@/components/demo-box";
import { PLAYGROUNDS_A } from "./playgrounds-a";
import { PLAYGROUNDS_B } from "./playgrounds-b";
import type { ReactNode } from "react";

export interface PlaygroundEntry {
  render: () => ReactNode;
  code: string;
}

const ALL_PLAYGROUNDS: Record<string, PlaygroundEntry> = {
  ...PLAYGROUNDS_A,
  ...PLAYGROUNDS_B,
};

export function ComponentPlayground({ name }: { name: string }) {
  const entry = ALL_PLAYGROUNDS[name];
  if (!entry) {
    return null;
  }

  return <DemoBox code={entry.code}>{entry.render()}</DemoBox>;
}
