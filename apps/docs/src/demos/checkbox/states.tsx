import { Checkbox } from "@palmpay/ui";

export default function CheckboxStatesDemo() {
  return (
    <div className="flex items-center gap-6">
      {
        // demo-code-start
        <>
          <Checkbox aria-label="未选中" />
          <Checkbox aria-label="选中" defaultChecked />
          <Checkbox aria-label="半选" indeterminate />
          <Checkbox aria-label="校验失败" aria-invalid />
          <Checkbox aria-label="禁用" disabled />
          <Checkbox aria-label="禁用且选中" disabled defaultChecked />
        </>
        // demo-code-end
      }
    </div>
  );
}
