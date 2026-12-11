import { useState } from "react";
import { Button, Toaster, createToastManager } from "@palmpay/ui";

export default function ToastCloseAllDemo() {
  const [manager] = useState(() => createToastManager());

  return (
    <div className="flex flex-wrap gap-2">
      {
        // demo-code-start
        <>
          <Toaster toastManager={manager} position="top" limit={5} />
          <Button
            variant="outline"
            onClick={() => {
              manager.info({ title: "订单已创建", timeout: 0 });
              manager.success({ title: "发票已开具", timeout: 0 });
              manager.warning({ title: "库存不足提醒", timeout: 0 });
            }}
          >
            弹出多条
          </Button>
          <Button variant="outline" onClick={() => manager.close()}>
            关闭全部
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
