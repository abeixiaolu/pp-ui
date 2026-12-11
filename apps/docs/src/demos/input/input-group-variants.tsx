import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@palmpay/ui";

export default function InputGroupVariantsDemo() {
  return (
    <div className="flex w-72 flex-col gap-4">
      {
        // demo-code-start
        <>
          <div className="grid gap-2">
            <span className="text-xs text-muted-foreground">outlined</span>
            <InputGroup variant="outlined">
              <InputGroupAddon>
                <InputGroupText>¥</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput allowClear defaultValue="1,280.00" />
            </InputGroup>
          </div>
          <div className="grid gap-2">
            <span className="text-xs text-muted-foreground">filled</span>
            <InputGroup variant="filled">
              <InputGroupAddon>
                <InputGroupText>¥</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput allowClear defaultValue="1,280.00" />
            </InputGroup>
          </div>
          <div className="grid gap-2">
            <span className="text-xs text-muted-foreground">borderless</span>
            <InputGroup variant="borderless">
              <InputGroupAddon>
                <InputGroupText>¥</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput allowClear defaultValue="1,280.00" />
            </InputGroup>
          </div>
          <div className="grid gap-2">
            <span className="text-xs text-muted-foreground">underlined</span>
            <InputGroup variant="underlined">
              <InputGroupAddon>
                <InputGroupText>¥</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput allowClear defaultValue="1,280.00" />
            </InputGroup>
          </div>
        </>
        // demo-code-end
      }
    </div>
  );
}
