import { Button, ButtonGroup } from "@palmpay/ui";

export default function ButtonGroupVerticalDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <ButtonGroup orientation="vertical">
          <Button variant="outline">Top</Button>
          <Button variant="outline">Middle</Button>
          <Button variant="outline">Bottom</Button>
        </ButtonGroup>
        // demo-code-end
      }
    </div>
  );
}
