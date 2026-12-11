import { Textarea } from "@palmpay/ui";

export default function TextareaBasicDemo() {
  return (
    <div className="w-72">
      {
        // demo-code-start
        <Textarea placeholder="请输入备注" />
        // demo-code-end
      }
    </div>
  );
}
