import { createTV } from "tailwind-variants/config";
import { twMergeConfig } from "./tw-merge-config";

export type { VariantProps } from "tailwind-variants";

export const tv = createTV({
  twMergeConfig,
});
