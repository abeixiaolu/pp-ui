import { Button } from "@palmpay/ui";
import { ArrowRight } from "lucide-react";

export default function ButtonLinkDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <>
          <Button render={<a href="#variants" />} nativeButton={false}>
            Open link
            <ArrowRight data-icon="inline-end" />
          </Button>
          <Button render={<a href="#variants" />} nativeButton={false} disabled>
            Disabled link
          </Button>
          <Button render={<a href="#variants" />} nativeButton={false} loading>
            Loading link
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
