import { Checkbox, Field, FieldLabel } from "@palmpay/ui";

export default function CheckboxBasicDemo() {
  return (
    <div className="flex flex-col gap-3">
      {
        // demo-code-start
        <Field orientation="horizontal">
          <Checkbox id="checkbox-terms" defaultChecked />
          <FieldLabel htmlFor="checkbox-terms">同意服务条款</FieldLabel>
        </Field>
        // demo-code-end
      }
    </div>
  );
}
