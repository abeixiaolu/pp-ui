import { useState } from "react";
import { Button, Toaster, createToastManager } from "@palmpay/ui";

export default function ToastNotificationDemo() {
  const [manager] = useState(() => createToastManager());

  return (
    <div className="flex flex-wrap gap-2">
      {
        // demo-code-start
        <>
          <Toaster toastManager={manager} />
          <Button
            variant="outline"
            onClick={() =>
              manager.warning({
                title: "结算单待审核",
                description: "共 12 笔订单待财务确认，请在今日 18:00 前处理。",
                actionProps: {
                  children: "去处理",
                  onClick: () => manager.close(),
                },
              })
            }
          >
            Notification 形态
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
