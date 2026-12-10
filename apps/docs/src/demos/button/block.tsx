import { Button } from "@palmpay/ui";

export default function ButtonBlockDemo() {
  return (
    <div className="mx-auto flex w-full max-w-xs flex-col gap-3">
      {
        // demo-code-start
        <>
          <Button block>Submit</Button>
          <Button block variant="outline">
            Cancel
          </Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
