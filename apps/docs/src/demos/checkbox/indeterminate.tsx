import { useState } from "react";
import { Checkbox, Field, FieldLabel } from "@palmpay/ui";

const OPTIONS = ["查看订单", "导出报表", "退款审批"];

export default function CheckboxIndeterminateDemo() {
  const [selected, setSelected] = useState<string[]>(["查看订单"]);
  const allChecked = selected.length === OPTIONS.length;
  const partial = selected.length > 0 && !allChecked;

  const toggle = (option: string, checked: boolean) =>
    setSelected((prev) => (checked ? [...prev, option] : prev.filter((item) => item !== option)));

  return (
    <div className="flex flex-col gap-3">
      <Field orientation="horizontal">
        <Checkbox
          id="perm-all"
          checked={allChecked}
          indeterminate={partial}
          onCheckedChange={(checked) => setSelected(checked ? OPTIONS : [])}
        />
        <FieldLabel htmlFor="perm-all">全部权限</FieldLabel>
      </Field>
      <div className="flex flex-col gap-3 pl-6">
        {OPTIONS.map((option) => (
          <Field key={option} orientation="horizontal">
            <Checkbox
              id={`perm-${option}`}
              checked={selected.includes(option)}
              onCheckedChange={(checked) => toggle(option, checked)}
            />
            <FieldLabel htmlFor={`perm-${option}`}>{option}</FieldLabel>
          </Field>
        ))}
      </div>
    </div>
  );
}
