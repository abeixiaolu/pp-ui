import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@palmpay/ui";

export default function InputGroupPrefixSuffixDemo() {
  return (
    <div className="w-72">
      {
        // demo-code-start
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>¥</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput placeholder="输入金额" inputMode="decimal" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>元</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        // demo-code-end
      }
    </div>
  );
}
