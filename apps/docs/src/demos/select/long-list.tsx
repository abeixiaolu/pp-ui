import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";

const cities = Array.from({ length: 40 }, (_, index) => ({
  value: `city-${index + 1}`,
  label: `城市 ${String(index + 1).padStart(2, "0")}`,
}));

export default function SelectLongListDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <Select items={cities} defaultValue="city-1">
          <SelectTrigger aria-label="长列表城市（可滚动）" className="min-w-48">
            <SelectValue placeholder="请选择城市" />
          </SelectTrigger>
          <SelectContent>
            {cities.map((city) => (
              <SelectItem key={city.value} value={city.value}>
                {city.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        // demo-code-end
      }
    </div>
  );
}
