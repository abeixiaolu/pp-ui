import { Checkbox, Field, FieldContent, FieldDescription, FieldLabel } from "@palmpay/ui";

export default function CheckboxDescriptionDemo() {
  return (
    <div className="max-w-sm">
      {
        // demo-code-start
        <Field orientation="horizontal">
          <Checkbox id="checkbox-notify" defaultChecked />
          <FieldContent>
            <FieldLabel htmlFor="checkbox-notify">审批结果通知</FieldLabel>
            <FieldDescription>审批通过或驳回时，通过站内信通知申请人。</FieldDescription>
          </FieldContent>
        </Field>
        // demo-code-end
      }
    </div>
  );
}
