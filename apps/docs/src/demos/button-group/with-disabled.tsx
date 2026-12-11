import { Button, ButtonGroup } from "@palmpay/ui";

export default function ButtonGroupWithDisabledDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <ButtonGroup>
          <Button variant="outline">Previous</Button>
          <Button variant="outline" disabled>
            Disabled
          </Button>
          <Button variant="outline">Next</Button>
        </ButtonGroup>
        // demo-code-end
      }
    </div>
  );
}
