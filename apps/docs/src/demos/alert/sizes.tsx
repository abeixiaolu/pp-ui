import { Alert } from "@palmpay/ui";

export default function AlertSizesDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {
        // demo-code-start
        <>
          <Alert
            size="sm"
            variant="info"
            title="紧凑提示"
            description="适合表单内嵌、弹窗顶部、表格上方。"
          />
          <Alert size="md" variant="info" title="标准提示" description="适合常规页面区块说明。" />
          <Alert size="sm" variant="default" showIcon title="手动显示图标" />
          <Alert size="sm" variant="warning" showIcon={false} title="手动隐藏图标" />
        </>
        // demo-code-end
      }
    </div>
  );
}
