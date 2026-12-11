import { useState } from "react";
import { Button, Toaster, createToastManager } from "@palmpay/ui";

export default function ToastDurationDemo() {
  const [manager] = useState(() => createToastManager());

  return (
    <div className="flex flex-wrap gap-2">
      {
        // demo-code-start
        <>
          <Toaster toastManager={manager} position="top" timeout={5000} />
          <Button variant="outline" onClick={() => manager.info({ title: "默认约 5 秒后关闭" })}>
            默认时长
          </Button>
          <Button
            variant="outline"
            onClick={() => manager.info({ title: "1 秒后关闭", timeout: 1000 })}
          >
            1 秒
          </Button>
          <Button
            variant="outline"
            onClick={() => manager.info({ title: "不会自动关闭", timeout: 0 })}
          >
            不自动关闭
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
