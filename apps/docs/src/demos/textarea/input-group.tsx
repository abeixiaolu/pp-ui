import { InputGroup, InputGroupAddon, InputGroupText, InputGroupTextarea } from "@palmpay/ui";

export default function TextareaInputGroupDemo() {
  return (
    <div className="w-72 pb-6">
      {
        // demo-code-start
        <InputGroup>
          <InputGroupAddon align="block-start">
            <InputGroupText>反馈</InputGroupText>
          </InputGroupAddon>
          <InputGroupTextarea
            showCount
            maxLength={120}
            placeholder="请描述你的问题"
            defaultValue="希望支持批量导出"
          />
        </InputGroup>
        // demo-code-end
      }
    </div>
  );
}
