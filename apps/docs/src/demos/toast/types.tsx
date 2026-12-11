import { useState } from "react";
import { Button, Toaster, createToastManager } from "@palmpay/ui";

export default function ToastTypesDemo() {
  const [manager] = useState(() => createToastManager());

  return (
    <div className="flex flex-wrap gap-2">
      {
        // demo-code-start
        <>
          <Toaster toastManager={manager} position="top" />
          <Button variant="outline" onClick={() => manager.success({ title: "提交成功" })}>
            成功
          </Button>
          <Button variant="outline" onClick={() => manager.info({ title: "已同步最新配置" })}>
            信息
          </Button>
          <Button variant="outline" onClick={() => manager.warning({ title: "额度即将用尽" })}>
            警告
          </Button>
          <Button variant="outline" onClick={() => manager.error({ title: "支付失败" })}>
            错误
          </Button>
          <Button
            variant="outline"
            onClick={() => manager.loading({ title: "正在导出报表…", timeout: 0 })}
          >
            加载中
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
