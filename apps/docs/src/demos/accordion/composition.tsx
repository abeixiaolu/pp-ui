import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
} from "@palmpay/ui"

export default function AccordionCompositionDemo() {
  return (
    <div className="w-full max-w-md">
      {
        // demo-code-start
        <Accordion variant="bordered" defaultValue={["custom"]}>
          <AccordionItem value="custom">
            <AccordionTrigger
              description="组合式可自由拼装头部布局"
              extra={<Badge variant="outline">自定义</Badge>}
            >
              复杂头部
            </AccordionTrigger>
            <AccordionContent>
              <p>
                需要更细粒度结构时，继续使用 AccordionItem / Trigger / Content
                组合调用，视觉与配置化模式一致。
              </p>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="nested">
            <AccordionTrigger>嵌套说明</AccordionTrigger>
            <AccordionContent>
              Context 会透传 variant、size、expandIcon 等配置，保证两种模式行为一致。
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        // demo-code-end
      }
    </div>
  )
}
