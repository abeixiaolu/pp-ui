import { Alert } from "@palmpay/ui";

export default function AlertBasicConfigDemo() {
  return (
    <div className="w-full max-w-xl">
      {
        // demo-code-start
        <>
          <Alert
            variant="info"
            title="本月账单已生成"
            description="请在 10 日前完成还款，逾期将产生滞纳金。"
          />
          <Alert
            variant="success"
            title="实名认证已通过"
            description="你现在可以体验全部账户功能。"
          />
        </>
        // demo-code-end
      }
    </div>
  );
}
