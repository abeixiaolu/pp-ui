import { Alert } from "@palmpay/ui";

export default function AlertClosableDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {
        // demo-code-start
        <Alert
          closable
          variant="info"
          title="可关闭提示"
          description="点击右侧关闭按钮，内容会在 200ms 退场后卸载。"
        />
        // demo-code-end
      }
    </div>
  );
}
