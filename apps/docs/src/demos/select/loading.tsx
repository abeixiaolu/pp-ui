import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";

const stores = [
  { value: "shenzhen", label: "深圳科技园门店" },
  { value: "shanghai", label: "上海陆家嘴门店" },
];

export default function SelectLoadingDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <Select items={stores} defaultValue="shenzhen">
          <SelectTrigger loading aria-label="门店（加载中）" className="min-w-48">
            <SelectValue placeholder="正在加载门店" />
          </SelectTrigger>
          <SelectContent>
            {stores.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        // demo-code-end
      }
    </div>
  );
}
