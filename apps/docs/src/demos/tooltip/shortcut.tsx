import { Button, Tooltip } from "@palmpay/ui";

export default function TooltipShortcutDemo() {
  return (
    <div className="flex w-full items-center justify-center gap-3">
      {
        // demo-code-start
      }
      <Tooltip content="保存文档" shortcut="⌘S">
        <Button variant="outline">保存</Button>
      </Tooltip>
      {
        // demo-code-end
      }
    </div>
  );
}
