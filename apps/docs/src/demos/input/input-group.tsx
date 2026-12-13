import {
  IconSlot,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@palmpay/ui";

export default function InputGroupPrefixSuffixDemo() {
  return (
    <div className="flex w-72 flex-col gap-4">
      {
        // demo-code-start
        <>
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>¥</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput placeholder="输入金额" inputMode="decimal" />
            <InputGroupAddon align="inline-end">
              <InputGroupText>元</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupAddon>
              <IconSlot name="search" />
            </InputGroupAddon>
            <InputGroupInput allowClear defaultValue="审批单" placeholder="搜索" />
          </InputGroup>
        </>
        // demo-code-end
      }
    </div>
  );
}
