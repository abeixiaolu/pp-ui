import { Button, ButtonGroup } from "@palmpay/ui";

export default function ButtonGroupHorizontalOutlineDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <ButtonGroup>
          <Button variant="outline">Left</Button>
          <Button variant="outline">Center</Button>
          <Button variant="outline">Right</Button>
        </ButtonGroup>
        // demo-code-end
      }
    </div>
  );
}
