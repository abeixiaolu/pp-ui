import { Button } from "@palmpay/ui";
import { ArrowRightIcon } from "@palmpay/icons";

export default function ButtonLinkDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <>
          <Button render={<a href="#variants" aria-label="Open link" />} nativeButton={false}>
            Open link
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <Button
            render={<a href="#variants" aria-label="Disabled link" />}
            nativeButton={false}
            disabled
          >
            Disabled link
          </Button>
          <Button
            render={<a href="#variants" aria-label="Loading link" />}
            nativeButton={false}
            loading
          >
            Loading link
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
