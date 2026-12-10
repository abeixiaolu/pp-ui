import { Button } from "@palmpay/ui";
import { PlusIcon } from "@palmpay/icons";

export default function ButtonIconOnlyDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <>
          <Button size="lg" aria-label="Add">
            <PlusIcon />
          </Button>
          <Button size="md" aria-label="Add">
            <PlusIcon />
          </Button>
          <Button size="sm" aria-label="Add">
            <PlusIcon />
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
