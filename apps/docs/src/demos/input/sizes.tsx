import { Input } from "@palmpay/ui";

export default function InputSizesDemo() {
  return (
    <div className="flex w-72 flex-col gap-4">
      {
        // demo-code-start
        <>
          <div className="grid gap-2">
            <span className="text-xs text-muted-foreground">sm · 24px</span>
            <Input size="sm" placeholder="紧凑筛选" />
          </div>
          <div className="grid gap-2">
            <span className="text-xs text-muted-foreground">md · 34px（默认）</span>
            <Input placeholder="常规表单" />
          </div>
          <div className="grid gap-2">
            <span className="text-xs text-muted-foreground">lg · 40px</span>
            <Input size="lg" placeholder="强调输入" />
          </div>
        </>
        // demo-code-end
      }
    </div>
  );
}
