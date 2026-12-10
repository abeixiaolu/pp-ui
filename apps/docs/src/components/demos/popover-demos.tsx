"use client";

import { Button, Popover, PopoverClose, PopoverDescription, PopoverTitle } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Button, Popover, PopoverClose, PopoverDescription, PopoverTitle } from "@palmpay/ui";

export function PopoverBasicDemo() {
  return (
    <Popover trigger={<Button variant="secondary">查看费率说明</Button>}>
      <div className="flex w-64 flex-col gap-2">
        <PopoverTitle className="text-pp-subtitle font-semibold text-main">实时结算费率</PopoverTitle>
        <PopoverDescription className="text-pp-sm text-normal">
          单笔代付按 0.35% 计费，最低 ¥1.00，T+0 实时到账。
        </PopoverDescription>
        <div className="flex justify-end pt-1">
          <PopoverClose render={<Button size="sm" variant="secondary">知道了</Button>} />
        </div>
      </div>
    </Popover>
  );
}`;

export function PopoverBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Popover trigger={<Button variant="secondary">查看费率说明</Button>}>
        <div className="flex w-64 flex-col gap-2">
          <PopoverTitle className="text-pp-subtitle font-semibold text-main">
            实时结算费率
          </PopoverTitle>
          <PopoverDescription className="text-pp-sm text-normal">
            单笔代付按 0.35% 计费，最低 ¥1.00，T+0 实时到账。
          </PopoverDescription>
          <div className="flex justify-end pt-1">
            <PopoverClose
              render={
                <Button size="sm" variant="secondary">
                  知道了
                </Button>
              }
            />
          </div>
        </div>
      </Popover>
    </DemoBox>
  );
}
