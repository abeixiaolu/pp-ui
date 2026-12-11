import { useState } from "react";
import { Button, Toaster, createToastManager } from "@palmpay/ui";

export default function ToastUpdatePromiseDemo() {
  const [manager] = useState(() => createToastManager());

  return (
    <div className="flex flex-wrap gap-2">
      {
        // demo-code-start
        <>
          <Toaster toastManager={manager} position="top" />
          <Button
            variant="outline"
            onClick={() => {
              const id = manager.loading({ title: "正在提交审核…", timeout: 0 });
              window.setTimeout(() => {
                manager.update(id, {
                  type: "success",
                  title: "审核已提交",
                  timeout: 3000,
                });
              }, 1200);
            }}
          >
            更新状态
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              void manager.promise(
                new Promise<{ count: number }>((resolve) => {
                  window.setTimeout(() => resolve({ count: 36 }), 1200);
                }),
                {
                  loading: "正在拉取对账结果…",
                  success: (result: { count: number }) => `对账完成，共 ${result.count} 笔`,
                  error: "对账失败，请重试",
                }
              );
            }}
          >
            Promise
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
