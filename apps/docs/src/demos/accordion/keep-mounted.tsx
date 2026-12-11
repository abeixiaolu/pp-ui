import { Accordion, Input, Label } from "@palmpay/ui";

export default function AccordionKeepMountedDemo() {
  return (
    <div className="grid w-full max-w-lg gap-6">
      {
        // demo-code-start
        <>
          <div className="space-y-2">
            <p className="text-muted-foreground text-xs">
              keepMounted：折叠后仍保留表单 DOM，便于统一校验
            </p>
            <Accordion
              variant="bordered"
              keepMounted
              defaultValue={["profile"]}
              items={[
                {
                  key: "profile",
                  label: "资料信息",
                  children: (
                    <div className="grid gap-3">
                      <div className="grid gap-1.5">
                        <Label htmlFor="acc-name">姓名</Label>
                        <Input id="acc-name" defaultValue="Palm" />
                      </div>
                      <div className="grid gap-1.5">
                        <Label htmlFor="acc-email">邮箱</Label>
                        <Input id="acc-email" defaultValue="hi@palmpay.com" />
                      </div>
                    </div>
                  ),
                },
                {
                  key: "billing",
                  label: "账单信息（折叠后字段仍在 DOM）",
                  children: (
                    <div className="grid gap-1.5">
                      <Label htmlFor="acc-tax">税号</Label>
                      <Input id="acc-tax" placeholder="选填" />
                    </div>
                  ),
                },
              ]}
            />
          </div>

          <div className="space-y-2">
            <p className="text-muted-foreground text-xs">
              默认 keepMounted=false：收起即卸载，适合重型表格/图表
            </p>
            <Accordion
              variant="card"
              items={[
                {
                  key: "chart",
                  label: "数据图表",
                  children: (
                    <div className="bg-muted text-muted-foreground flex h-28 items-center justify-center rounded-md text-sm">
                      重型图表占位（收起即销毁）
                    </div>
                  ),
                },
                {
                  key: "table",
                  label: "明细表格",
                  children: (
                    <div className="bg-muted text-muted-foreground flex h-28 items-center justify-center rounded-md text-sm">
                      大型表格占位（收起即销毁）
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </>
        // demo-code-end
      }
    </div>
  );
}
