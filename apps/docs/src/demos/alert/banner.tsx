import { Alert } from "@palmpay/ui";

export default function AlertBannerDemo() {
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-lg border">
      {
        // demo-code-start
        <>
          <Alert
            banner
            variant="warning"
            title="系统升级公告"
            description="12 月 15 日 02:00–04:00 期间，部分服务不可用。"
          />
          <Alert
            banner
            appearance="solid"
            variant="info"
            title="安全提醒"
            description="检测到异地登录，请及时确认账户安全。"
          />
        </>
        // demo-code-end
      }
    </div>
  );
}
