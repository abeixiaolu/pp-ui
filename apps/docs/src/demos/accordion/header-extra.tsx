import { SettingsIcon } from "@palmpay/icons";
import { Accordion, Badge, Button, Switch } from "@palmpay/ui";

export default function AccordionHeaderExtraDemo() {
  return (
    <div className="w-full max-w-lg">
      {
        // demo-code-start
        <Accordion
          variant="bordered"
          defaultValue={["notify"]}
          items={[
            {
              key: "notify",
              label: "消息通知",
              description: "控制站内信与邮件提醒",
              icon: <SettingsIcon className="size-4" />,
              extra: <Badge variant="secondary">Beta</Badge>,
              children: "可在此配置通知渠道与频率。",
            },
            {
              key: "security",
              label: "安全策略",
              description: "右侧开关与标题栏点击互不干扰",
              extra: <Switch aria-label="启用安全策略" defaultChecked />,
              children: "二次验证、登录设备管理等。",
            },
            {
              key: "edit",
              label: "模块操作",
              description: "extra 可放按钮等操作区",
              extra: (
                <Button size="sm" variant="outline">
                  编辑
                </Button>
              ),
              children: "适合详情页中带操作按钮的模块标题。",
            },
          ]}
        />
        // demo-code-end
      }
    </div>
  );
}
