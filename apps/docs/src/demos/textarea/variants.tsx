import { Textarea } from "@palmpay/ui";

export default function TextareaVariantsDemo() {
  return (
    <div className="flex w-72 flex-col gap-4">
      {
        // demo-code-start
        <>
          <div className="grid gap-2">
            <span className="text-xs text-muted-foreground">outlined · 描边（默认）</span>
            <Textarea variant="outlined" defaultValue="Palm UI" />
          </div>
          <div className="grid gap-2">
            <span className="text-xs text-muted-foreground">filled · 浅底</span>
            <Textarea variant="filled" defaultValue="Palm UI" />
          </div>
          <div className="grid gap-2">
            <span className="text-xs text-muted-foreground">borderless · 无边框</span>
            <Textarea variant="borderless" defaultValue="Palm UI" />
          </div>
          <div className="grid gap-2">
            <span className="text-xs text-muted-foreground">underlined · 仅底边</span>
            <Textarea variant="underlined" defaultValue="Palm UI" />
          </div>
        </>
        // demo-code-end
      }
    </div>
  );
}
