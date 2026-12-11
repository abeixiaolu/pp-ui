import { Input } from "@palmpay/ui";

export default function InputInvalidDemo() {
  return (
    <div className="w-72">
      {
        // demo-code-start
        <Input aria-invalid="true" defaultValue="not-an-email" />
        // demo-code-end
      }
    </div>
  );
}
