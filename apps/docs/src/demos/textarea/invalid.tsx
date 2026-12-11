import { Textarea } from "@palmpay/ui";

export default function TextareaInvalidDemo() {
  return (
    <div className="w-72">
      {
        // demo-code-start
        <Textarea aria-invalid="true" defaultValue="内容不符合要求" />
        // demo-code-end
      }
    </div>
  );
}
