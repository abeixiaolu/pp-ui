import { Button } from "@palmpay/ui";
import { Plus } from "lucide-react";

export default function ButtonIconOnlyDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <>
          <Button size="lg" aria-label="Add">
            <Plus />
          </Button>
          <Button size="md" aria-label="Add">
            <Plus />
          </Button>
          <Button size="sm" aria-label="Add">
            <Plus />
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
