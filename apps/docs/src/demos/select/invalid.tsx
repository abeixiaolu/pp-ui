import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";

const businessTypes = [
  { value: "retail", label: "零售批发" },
  { value: "catering", label: "餐饮服务" },
  { value: "education", label: "教育培训" },
];

export default function SelectInvalidDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <>
          <Select items={businessTypes} defaultValue="retail">
            <SelectTrigger aria-invalid="true" aria-label="经营类目" className="min-w-48">
              <SelectValue placeholder="请选择经营类目" />
            </SelectTrigger>
            <SelectContent>
              {businessTypes.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-error text-xs">所选类目与营业执照经营范围不一致，请重新选择。</p>
        </>
        // demo-code-end
      }
    </div>
  );
}
