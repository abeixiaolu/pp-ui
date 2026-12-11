import { useState } from "react";
import { Button, Toaster, createToastManager } from "@palmpay/ui";

export default function ToastStackDemo() {
  const [manager] = useState(() => createToastManager());
  const [count, setCount] = useState(0);

  return (
    <div className="flex flex-wrap gap-2">
      {
        // demo-code-start
        <>
          <Toaster toastManager={manager} limit={3} />
          <Button
            variant="outline"
            onClick={() => {
              const next = count + 1;
              setCount(next);
              manager.info({
                title: `新消息 ${next}`,
                description: "鼠标悬停可展开堆叠中的提示。",
                timeout: 0,
              });
            }}
          >
            连续弹出
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
