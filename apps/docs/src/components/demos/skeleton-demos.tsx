"use client";

import { Skeleton } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Skeleton } from "@palmpay/ui";

export function SkeletonBasicDemo() {
  return (
    <div className="flex w-full max-w-md items-center gap-4">
      <Skeleton variant="circular" className="size-11 shrink-0" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton variant="text" className="h-4 w-2/3" />
        <Skeleton variant="text" className="h-3.5 w-1/2" />
      </div>
    </div>
  );
}`;

export function SkeletonBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-md items-center gap-4">
        <Skeleton variant="circular" className="size-11 shrink-0" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton variant="text" className="h-4 w-2/3" />
          <Skeleton variant="text" className="h-3.5 w-1/2" />
        </div>
      </div>
    </DemoBox>
  );
}
