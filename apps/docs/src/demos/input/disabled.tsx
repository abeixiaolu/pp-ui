import { Input } from "@palmpay/ui";

export default function InputDisabledDemo() {
  return (
    <div className="w-72">
      {
        // demo-code-start
        <Input disabled defaultValue="不可编辑的内容" />
        // demo-code-end
      }
    </div>
  );
}
