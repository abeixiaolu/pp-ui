import { describe, expectTypeOf, it } from "vite-plus/test";
import type { ButtonProps, ButtonVariant } from "../components/button";
import type { DialogProps } from "../components/dialog";
import type { InputProps } from "../components/input";
import type { SwitchProps, SwitchSize } from "../components/switch";
import type { TabsProps } from "../components/tabs";

describe("core component prop types", () => {
  it("exposes expected variant and size props", () => {
    expectTypeOf<ButtonProps["variant"]>().toEqualTypeOf<ButtonVariant | undefined>();
    expectTypeOf<InputProps["size"]>().toEqualTypeOf<"sm" | "md" | "lg" | undefined>();
    expectTypeOf<SwitchProps["size"]>().toEqualTypeOf<SwitchSize | undefined>();
    expectTypeOf<TabsProps["variant"]>().toEqualTypeOf<"line" | "pill" | undefined>();
    expectTypeOf<DialogProps["open"]>().toEqualTypeOf<boolean | undefined>();
  });
});
