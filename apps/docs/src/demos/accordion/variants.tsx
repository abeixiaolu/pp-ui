import { Accordion } from "@palmpay/ui";

const items = [
  {
    key: "a",
    label: "面板一",
    children: "内容区域示例。",
  },
  {
    key: "b",
    label: "面板二",
    children: "内容区域示例。",
  },
];

export default function AccordionVariantsDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-6">
      {
        // demo-code-start
        <>
          <div className="space-y-2">
            <p className="text-muted-foreground text-xs">default</p>
            <Accordion variant="default" defaultValue={["a"]} items={items} />
          </div>
          <div className="space-y-2">
            <p className="text-muted-foreground text-xs">bordered</p>
            <Accordion variant="bordered" defaultValue={["a"]} items={items} />
          </div>
          <div className="space-y-2">
            <p className="text-muted-foreground text-xs">card</p>
            <Accordion variant="card" defaultValue={["a"]} items={items} />
          </div>
        </>
        // demo-code-end
      }
    </div>
  );
}
