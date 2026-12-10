import { Button } from "@palmpay/ui";
import { Plus, Search } from "lucide-react";

export default function ButtonWithIconDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <>
          <Button>
            <Plus data-icon="inline-start" />
            Create
          </Button>
          <Button variant="outline">
            Search
            <Search data-icon="inline-end" />
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
