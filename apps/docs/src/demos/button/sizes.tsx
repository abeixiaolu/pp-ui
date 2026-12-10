import { Button } from "@palmpay/ui";

export default function ButtonSizesDemo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3">
      {
        // demo-code-start
        <>
          <Button size="lg">Large (40px)</Button>
          <Button size="md">Medium (34px)</Button>
          <Button size="sm">Small (24px)</Button>
        </>
        // demo-code-end
      }
    </div>
  );
}
