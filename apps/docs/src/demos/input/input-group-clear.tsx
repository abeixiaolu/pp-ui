import { IconSlot, InputGroup, InputGroupAddon, InputGroupInput } from "@palmpay/ui";

export default function InputGroupAllowClearDemo() {
  return (
    <div className="w-72">
      {
        // demo-code-start
        <InputGroup>
          <InputGroupAddon>
            <IconSlot name="search" />
          </InputGroupAddon>
          <InputGroupInput allowClear defaultValue="审批单" placeholder="搜索" />
        </InputGroup>
        // demo-code-end
      }
    </div>
  );
}
