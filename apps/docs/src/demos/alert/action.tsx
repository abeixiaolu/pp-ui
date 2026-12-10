import { Alert, AlertAction, AlertDescription, AlertTitle, Button } from "@palmpay/ui";

export default function AlertActionDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {
        // demo-code-start
        <>
          <Alert
            variant="warning"
            title="身份信息即将过期"
            description="请在 7 日内更新身份证有效期，否则部分功能将受限。"
            action={
              <Button size="sm" variant="outline">
                去更新
              </Button>
            }
          />
          <Alert variant="error">
            <AlertTitle>还款失败</AlertTitle>
            <AlertDescription>
              <ul>
                <li>银行卡余额不足</li>
                <li>可更换银行卡后重试</li>
              </ul>
            </AlertDescription>
            <AlertAction>
              <Button size="sm" variant="outline">
                更换银行卡
              </Button>
            </AlertAction>
          </Alert>
        </>
        // demo-code-end
      }
    </div>
  );
}
