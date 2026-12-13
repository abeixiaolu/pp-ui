import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";

const merchantTypes = [
  { value: "direct", label: "直连商户" },
  { value: "isv", label: "服务商" },
  { value: "platform", label: "平台商户" },
];

export default function SelectVariantsDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <>
          <div className="grid w-full justify-items-center gap-2">
            <span className="text-tertiary text-xs">outlined · 描边（默认）</span>
            <Select items={merchantTypes} defaultValue="direct">
              <SelectTrigger variant="outlined" aria-label="商户类型（描边）" className="min-w-48">
                <SelectValue placeholder="请选择商户类型" />
              </SelectTrigger>
              <SelectContent>
                {merchantTypes.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid w-full justify-items-center gap-2">
            <span className="text-tertiary text-xs">filled · 浅底</span>
            <Select items={merchantTypes} defaultValue="direct">
              <SelectTrigger variant="filled" aria-label="商户类型（浅底）" className="min-w-48">
                <SelectValue placeholder="请选择商户类型" />
              </SelectTrigger>
              <SelectContent>
                {merchantTypes.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid w-full justify-items-center gap-2">
            <span className="text-tertiary text-xs">borderless · 无边框</span>
            <Select items={merchantTypes} defaultValue="isv">
              <SelectTrigger
                variant="borderless"
                aria-label="商户类型（无边框）"
                className="min-w-48"
              >
                <SelectValue placeholder="请选择商户类型" />
              </SelectTrigger>
              <SelectContent>
                {merchantTypes.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid w-full justify-items-center gap-2">
            <span className="text-tertiary text-xs">underlined · 仅底边</span>
            <Select items={merchantTypes} defaultValue="platform">
              <SelectTrigger
                variant="underlined"
                aria-label="商户类型（仅底边）"
                className="min-w-48"
              >
                <SelectValue placeholder="请选择商户类型" />
              </SelectTrigger>
              <SelectContent>
                {merchantTypes.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
        // demo-code-end
      }
    </div>
  );
}
