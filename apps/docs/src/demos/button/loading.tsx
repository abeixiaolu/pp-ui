import { useState } from "react";
import { Button } from "@palmpay/ui";
import { ArrowRight, Plus } from "lucide-react";

export default function ButtonLoadingDemo() {
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full flex-wrap items-center justify-center gap-3">
        <Button variant="outline" onClick={() => setLoading((value) => !value)}>
          {loading ? "Stop loading" : "Start loading"}
        </Button>
      </div>
      <div className="flex w-full flex-wrap items-center justify-center gap-3">
        {
          // demo-code-start
          <>
            <Button loading={loading}>Save</Button>
            <Button variant="outline" loading={loading}>
              <Plus data-icon="inline-start" />
              Create
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button variant="secondary" loading={loading} aria-label="Add">
              <Plus />
            </Button>
          </>
          // demo-code-end
        }
      </div>
    </div>
  );
}
