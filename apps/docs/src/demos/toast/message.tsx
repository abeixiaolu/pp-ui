import { useState } from "react";
import { Button, Toaster, createToastManager } from "@palmpay/ui";

export default function ToastMessageDemo() {
  const [manager] = useState(() => createToastManager());

  return (
    <div className="flex flex-wrap gap-2">
      {
        // demo-code-start
        <>
          <Toaster toastManager={manager} position="top" />
          <Button variant="outline" onClick={() => manager.success({ title: "复制成功" })}>
            Message 形态
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
