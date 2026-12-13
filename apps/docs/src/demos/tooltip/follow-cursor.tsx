import { Button, Tooltip } from "@palmpay/ui";

export default function TooltipFollowCursorDemo() {
  return (
    <div className="flex w-full items-center justify-center">
      {
        // demo-code-start
      }
      <Tooltip content="沿这里上下移动指针" followCursor="y">
        <Button variant="outline" className="h-40 w-16">
          竖直区域
        </Button>
      </Tooltip>
      {
        // demo-code-end
      }
    </div>
  );
}
