import { useState } from "react";
import { Button, Toaster, createToastManager } from "@palmpay/ui";

export default function ToastBasicDemo() {
  const [manager] = useState(() => createToastManager());

  return (
    <div className="flex flex-wrap gap-2">
      {
        // demo-code-start
        <>
          <Toaster toastManager={manager} position="top" />
          <Button variant="outline" onClick={() => manager.add({ title: "草稿已自动保存" })}>
            显示提示
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
