import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@palmpay/ui";

const directMerchants = [
  { value: "sz-retail", label: "深圳南山零售门店" },
  { value: "sh-catering", label: "上海静安餐饮门店" },
];

const partnerMerchants = [
  { value: "isv-a", label: "华南服务商 · 云启科技" },
  { value: "isv-b", label: "华东服务商 · 汇联支付" },
];

const allMerchants = [...directMerchants, ...partnerMerchants];

export default function SelectGroupDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <Select items={allMerchants} defaultValue="sz-retail">
          <SelectTrigger aria-label="交易商户" className="min-w-48">
            <SelectValue placeholder="请选择交易商户" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>直连商户</SelectLabel>
              {directMerchants.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>服务商商户</SelectLabel>
              {partnerMerchants.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        // demo-code-end
      }
    </div>
  );
}
