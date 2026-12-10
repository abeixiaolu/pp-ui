"use client";

import { Alert, Button } from "@palmpay/ui";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { DemoBox } from "../demo-box";

const BASIC_CODE = `import { Alert, Button } from "@palmpay/ui";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";

export function AlertBasicDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Alert variant="info" icon={<Info className="size-4" />} title="系统升级通知" description="本周日 02:00 - 03:00 将进行清分网关维护。" />
      <Alert variant="success" icon={<CheckCircle2 className="size-4" />} title="实名认证已通过" description="您的商户收单权限已生效。" />
      <Alert variant="warning" icon={<AlertTriangle className="size-4" />} title="API 密钥即将过期" description="请在 7 天内完成密钥轮换。" action={<Button size="sm" variant="secondary">去轮换</Button>} />
      <Alert variant="error" icon={<AlertCircle className="size-4" />} title="代付通道异常" description="检测到下游银行返回超时，已自动切换备用通道。" />
    </div>
  );
}`;

export function AlertBasicDemo() {
  return (
    <DemoBox code={BASIC_CODE} align="center" padding="compact" minHeightClass="min-h-0">
      <div className="flex w-full max-w-lg flex-col gap-3">
        <Alert
          variant="info"
          icon={<Info className="size-4" />}
          title="系统升级通知"
          description="本周日 02:00 - 03:00 将进行清分网关维护。"
        />
        <Alert
          variant="success"
          icon={<CheckCircle2 className="size-4" />}
          title="实名认证已通过"
          description="您的商户收单权限已生效。"
        />
        <Alert
          variant="warning"
          icon={<AlertTriangle className="size-4" />}
          title="API 密钥即将过期"
          description="请在 7 天内完成密钥轮换。"
          action={
            <Button size="sm" variant="secondary">
              去轮换
            </Button>
          }
        />
        <Alert
          variant="error"
          icon={<AlertCircle className="size-4" />}
          title="代付通道异常"
          description="检测到下游银行返回超时，已自动切换备用通道。"
        />
      </div>
    </DemoBox>
  );
}
