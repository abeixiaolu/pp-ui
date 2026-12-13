import {
  RadioGroup,
  type RadioGroupSize,
  type RadioGroupVariant,
  type RadioOption,
} from "@palmpay/ui";

const SIZES: RadioGroupSize[] = ["sm", "md", "lg"];

const cycleOptions: RadioOption[] = [
  { value: "day", label: "按日" },
  { value: "week", label: "按周" },
  { value: "month", label: "按月" },
];

const planOptions: RadioOption[] = [
  { value: "basic", label: "基础版", description: "适合小型商户，包含基础对账与结算。" },
  { value: "pro", label: "专业版", description: "支持多门店、分账与经营分析。" },
  { value: "enterprise", label: "企业版", description: "专属通道、专属服务经理与定制报表。" },
];

function SizeGroup({ variant, size }: { variant: RadioGroupVariant; size: RadioGroupSize }) {
  return (
    <RadioGroup
      variant={variant}
      size={size}
      defaultValue="day"
      options={cycleOptions}
      aria-label={`${variant} ${size}`}
      className="w-fit"
    />
  );
}

export default function RadioGroupVariantsSizesDemo() {
  return (
    <div className="flex w-fit flex-col items-center gap-6">
      {
        // demo-code-start
        <>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {SIZES.map((size) => (
              <SizeGroup key={`default-${size}`} variant="default" size={size} />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {SIZES.map((size) => (
              <SizeGroup key={`button-${size}`} variant="button" size={size} />
            ))}
          </div>
          <RadioGroup
            variant="card"
            defaultValue="pro"
            options={planOptions}
            aria-label="套餐"
            className="w-72"
          />
        </>
        // demo-code-end
      }
    </div>
  );
}
