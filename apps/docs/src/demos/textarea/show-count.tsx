import { Textarea } from "@palmpay/ui";

export default function TextareaShowCountDemo() {
  return (
    <div className="flex w-72 flex-col gap-4">
      {
        // demo-code-start
        <>
          <Textarea showCount placeholder="无上限，只显示当前字数" />
          <Textarea showCount maxLength={100} placeholder="最多 100 字" defaultValue="Palm UI" />
        </>
        // demo-code-end
      }
    </div>
  );
}
