import type { ReactNode } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@palmpay/ui";

type Option = { value: string; label: string; icon?: ReactNode };

export function PlatformSelect({
  label,
  value,
  options,
  onValueChange,
  disabled,
}: {
  label: string;
  value: string;
  options: readonly Option[];
  onValueChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <Select size="sm" value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger aria-label={label} className="min-w-0" />
      <SelectContent align="end">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} leadingIcon={option.icon}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
