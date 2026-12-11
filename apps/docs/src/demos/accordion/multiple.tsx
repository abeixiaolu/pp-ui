import { Accordion } from "@palmpay/ui";

export default function AccordionMultipleDemo() {
  return (
    <div className="w-full max-w-md">
      {
        // demo-code-start
        <Accordion
          multiple
          defaultValue={["one", "two"]}
          items={[
            {
              key: "one",
              label: "基础信息",
              children: "姓名、手机号、邮箱等字段可放在此分组。",
            },
            {
              key: "two",
              label: "结算配置",
              children: "费率、结算周期、账户信息等。",
            },
            {
              key: "three",
              label: "风控规则",
              children: "限额、黑名单与告警策略。",
            },
          ]}
        />
        // demo-code-end
      }
    </div>
  );
}
