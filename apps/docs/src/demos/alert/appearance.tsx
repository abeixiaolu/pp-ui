import { Alert } from "@palmpay/ui";

export default function AlertAppearanceDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {
        // demo-code-start
        <>
          <Alert
            appearance="soft"
            variant="info"
            title="软提示"
            description="浅色语义背景，适合页面内嵌说明。"
          />
          <Alert
            appearance="solid"
            variant="error"
            title="强提醒"
            description="实色填充 + 白色文字，适合高优先级中断提示。"
          />
        </>
        // demo-code-end
      }
    </div>
  );
}
