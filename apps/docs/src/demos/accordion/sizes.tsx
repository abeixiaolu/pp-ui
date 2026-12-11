import { Accordion } from "@palmpay/ui";

const items = [
  {
    key: "a",
    label: "标题",
    description: "次要说明文字",
    children: "面板内容。",
  },
];

export default function AccordionSizesDemo() {
  return (
    <div className="grid w-full max-w-md gap-6">
      {
        // demo-code-start
        <>
          <Accordion variant="bordered" size="sm" defaultValue={["a"]} items={items} />
          <Accordion variant="bordered" size="md" defaultValue={["a"]} items={items} />
          <Accordion variant="bordered" size="lg" defaultValue={["a"]} items={items} />
        </>
        // demo-code-end
      }
    </div>
  );
}
