import { Button, ButtonGroup, ButtonGroupText } from "@palmpay/ui";
import { CopyIcon } from "@palmpay/icons";

export default function ButtonGroupWithTextDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <ButtonGroup>
          <ButtonGroupText>https://fx.sh</ButtonGroupText>
          <Button variant="outline">
            <CopyIcon data-icon="inline-start" />
            Copy
          </Button>
        </ButtonGroup>
        // demo-code-end
      }
    </div>
  );
}
