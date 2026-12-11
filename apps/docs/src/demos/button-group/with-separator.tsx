import { Button, ButtonGroup, ButtonGroupSeparator } from "@palmpay/ui";

export default function ButtonGroupWithSeparatorDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <>
          <ButtonGroup>
            <Button variant="outline">Cut</Button>
            <ButtonGroupSeparator />
            <Button variant="outline">Copy</Button>
            <ButtonGroupSeparator />
            <Button variant="outline">Paste</Button>
          </ButtonGroup>
          <ButtonGroup>
            <Button>Cut</Button>
            <ButtonGroupSeparator />
            <Button>Copy</Button>
            <ButtonGroupSeparator />
            <Button>Paste</Button>
          </ButtonGroup>
        </>
        // demo-code-end
      }
    </div>
  );
}
