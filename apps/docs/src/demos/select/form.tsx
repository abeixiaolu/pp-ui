import {
  Button,
  Field,
  FieldDescription,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@palmpay/ui";

const settlementAccounts = [
  { value: "bank", label: "招商银行 · 对公账户 6225" },
  { value: "wechat", label: "微信商户号 · 1688" },
  { value: "alipay", label: "支付宝商户号 · 2088" },
];

export default function SelectFormDemo() {
  return (
    <div className="flex w-72 flex-col items-center gap-3">
      {
        // demo-code-start
        <form className="flex w-full flex-col gap-3" onSubmit={(event) => event.preventDefault()}>
          <Field>
            <FieldLabel htmlFor="settlement-account">结算账户</FieldLabel>
            <Select items={settlementAccounts} defaultValue="bank" name="settlementAccount">
              <SelectTrigger id="settlement-account" className="w-full">
                <SelectValue placeholder="请选择结算账户" />
              </SelectTrigger>
              <SelectContent>
                {settlementAccounts.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription>结算账户变更后需重新签署分账协议。</FieldDescription>
          </Field>
          <Button type="submit" className="w-fit">
            提交变更
          </Button>
        </form>
        // demo-code-end
      }
    </div>
  );
}
