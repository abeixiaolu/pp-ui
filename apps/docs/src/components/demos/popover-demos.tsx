"use client";

import { Button, Popover, PopoverClose, PopoverDescription, PopoverTitle } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Button, Popover, PopoverClose, PopoverDescription, PopoverTitle } from "@palmpay/ui";

export function PopoverBasicDemo() {
  return (
    <Popover trigger={<Button variant="secondary">View fee details</Button>}>
      <div className="flex w-64 flex-col gap-2">
        <PopoverTitle className="text-pp-subtitle font-semibold text-main">Instant settlement fee</PopoverTitle>
        <PopoverDescription className="text-pp-sm text-normal">
          Each payout costs 0.35%, with a minimum fee of ¥1.00. Funds settle on the same day.
        </PopoverDescription>
        <div className="flex justify-end pt-1">
          <PopoverClose render={<Button size="sm" variant="secondary">Got it</Button>} />
        </div>
      </div>
    </Popover>
  );
}`;

export function PopoverBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <Popover trigger={<Button variant="secondary">View fee details</Button>}>
        <div className="flex w-64 flex-col gap-2">
          <PopoverTitle className="text-pp-subtitle font-semibold text-main">
            Instant settlement fee
          </PopoverTitle>
          <PopoverDescription className="text-pp-sm text-normal">
            Each payout costs 0.35%, with a minimum fee of ¥1.00. Funds settle on the same day.
          </PopoverDescription>
          <div className="flex justify-end pt-1">
            <PopoverClose
              render={
                <Button size="sm" variant="secondary">
                  Got it
                </Button>
              }
            />
          </div>
        </div>
      </Popover>
    </DemoBox>
  );
}
