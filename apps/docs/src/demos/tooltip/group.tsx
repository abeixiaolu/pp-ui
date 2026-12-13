import { Button, Tooltip, TooltipGroup } from "@palmpay/ui";
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@palmpay/icons";

export default function TooltipGroupDemo() {
  return (
    <div className="flex w-full items-center justify-center gap-1">
      {
        // demo-code-start
      }
      <TooltipGroup>
        <Tooltip content="加粗" shortcut="⌘B">
          <Button variant="outline" size="sm" aria-label="加粗">
            <BoldIcon className="size-4" />
          </Button>
        </Tooltip>
        <Tooltip content="斜体" shortcut="⌘I">
          <Button variant="outline" size="sm" aria-label="斜体">
            <ItalicIcon className="size-4" />
          </Button>
        </Tooltip>
        <Tooltip content="下划线" shortcut="⌘U">
          <Button variant="outline" size="sm" aria-label="下划线">
            <UnderlineIcon className="size-4" />
          </Button>
        </Tooltip>
      </TooltipGroup>
      {
        // demo-code-end
      }
    </div>
  );
}
