import { Button, ButtonGroup } from "@palmpay/ui";

export default function ButtonGroupHorizontalSolidDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <ButtonGroup>
          <Button>Day</Button>
          <Button>Week</Button>
          <Button>Month</Button>
        </ButtonGroup>
        // demo-code-end
      }
    </div>
  );
}
