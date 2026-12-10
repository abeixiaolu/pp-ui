import { Button, ButtonGroup } from "@palmpay/ui";
import { SearchIcon, TrashIcon } from "@palmpay/icons";

export default function ButtonGroupDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <>
          <ButtonGroup>
            <Button variant="outline">Left</Button>
            <Button variant="outline">Center</Button>
            <Button variant="outline">Right</Button>
          </ButtonGroup>
          <ButtonGroup>
            <Button variant="outline" aria-label="Search">
              <SearchIcon />
            </Button>
            <Button variant="outline" aria-label="Delete">
              <TrashIcon />
            </Button>
          </ButtonGroup>
        </>
        // demo-code-end
      }
    </div>
  );
}
