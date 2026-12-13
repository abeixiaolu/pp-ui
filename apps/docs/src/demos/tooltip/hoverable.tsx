import { Button, Tooltip } from "@palmpay/ui";

export default function TooltipHoverableDemo() {
  return (
    <div className="flex w-full items-center justify-center">
      {
        // demo-code-start
      }
      <Tooltip content="指针无法进入这条气泡" hoverable={false}>
        <Button variant="outline">hoverable=false</Button>
      </Tooltip>
      {
        // demo-code-end
      }
    </div>
  );
}
