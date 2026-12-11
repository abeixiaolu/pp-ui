import { Alert, Button } from "@palmpay/ui";

export default function AlertBasicConfigDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {
        // demo-code-start
        <>
          <Alert title="本月账单已生成" description="请在 10 日前完成还款，逾期将产生滞纳金。" />
          <Alert
            title="实名认证已通过"
            action={
              <Button size="sm" variant="outline">
                查看详情
              </Button>
            }
          />
        </>
        // demo-code-end
      }
    </div>
  );
}
