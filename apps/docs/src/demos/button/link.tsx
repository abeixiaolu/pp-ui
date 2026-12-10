import { Button } from "@palmpay/ui";
import { ArrowRightIcon } from "@palmpay/icons";

export default function ButtonLinkDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <>
          <Button render={<a href="#variants" />} nativeButton={false}>
            Open link
            <ArrowRightIcon data-icon="inline-end" />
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
