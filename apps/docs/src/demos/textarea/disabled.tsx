import { Textarea } from "@palmpay/ui";

export default function TextareaDisabledDemo() {
  return (
    <div className="w-72">
      {
        // demo-code-start
        <Textarea disabled defaultValue="不可编辑的内容" />
        // demo-code-end
      }
    </div>
  );
}
