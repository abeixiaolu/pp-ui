import { useState } from "react";
import { Alert, Button } from "@palmpay/ui";

export default function AlertControlledDemo() {
  const [open, setOpen] = useState(true);

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      {
        // demo-code-start
        <Alert
          open={open}
          onOpenChange={setOpen}
          closable
          variant="success"
          title="受控显隐"
          description="open 与 onOpenChange 交由外部状态管理，便于与埋点、路由或引导流程联动。"
        />
        // demo-code-end
      }
      {!open ? (
        <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
          重新打开提示
        </Button>
      ) : null}
    </div>
  );
}
