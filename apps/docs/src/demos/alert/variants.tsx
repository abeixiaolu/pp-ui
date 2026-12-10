import { Alert } from "@palmpay/ui";

export default function AlertVariantsDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {
        // demo-code-start
        <>
          <Alert
            variant="default"
            showIcon
            title="默认提示"
            description="通用信息，不使用语义色。"
          />
          <Alert variant="info" title="系统维护通知" description="今晚 23:00 至 24:00 暂停服务。" />
          <Alert variant="success" title="转账成功" description="资金已实时到账。" />
          <Alert variant="warning" title="风险提示" description="请勿向陌生人透露验证码。" />
          <Alert variant="error" title="支付失败" description="银行卡余额不足，请更换支付方式。" />
          <Alert
            variant="destructive"
            title="删除失败"
            description="destructive 是 error 的兼容别名。"
          />
        </>
        // demo-code-end
      }
    </div>
  );
}
