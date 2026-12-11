import { useState } from "react";
import { Button, Toaster, createToastManager, type ToastPosition } from "@palmpay/ui";

const POSITIONS: { value: ToastPosition; label: string }[] = [
  { value: "top", label: "顶部居中" },
  { value: "top-left", label: "左上" },
  { value: "top-right", label: "右上" },
  { value: "bottom", label: "底部居中" },
  { value: "bottom-left", label: "左下" },
  { value: "bottom-right", label: "右下" },
];

export default function ToastPositionDemo() {
  const [manager] = useState(() => createToastManager());
  const [position, setPosition] = useState<ToastPosition>("top");

  return (
    <div className="flex flex-col gap-3">
      {
        // demo-code-start
        <>
          <Toaster toastManager={manager} position={position} />
          <div className="flex flex-wrap gap-2">
            {POSITIONS.map((item) => (
              <Button
                key={item.value}
                variant={position === item.value ? "default" : "outline"}
                onClick={() => {
                  setPosition(item.value);
                  manager.info({ title: `当前位置：${item.label}` });
                }}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </>
        // demo-code-end
      }
    </div>
  );
}
