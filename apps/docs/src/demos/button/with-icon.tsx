import { Button } from "@palmpay/ui";
import { PlusIcon, SearchIcon } from "@palmpay/icons";

export default function ButtonWithIconDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <>
          <Button>
            <PlusIcon data-icon="inline-start" />
            Create
          </Button>
          <Button variant="outline">
            Search
            <SearchIcon data-icon="inline-end" />
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
