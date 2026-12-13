import { describe, expect, it } from "vite-plus/test";
import { cn } from "./cn";

describe("cn", () => {
  it("preserves typography token alongside text color token", () => {
    expect(cn("text-sm", "text-default")).toBe("text-sm text-default");
    expect(cn("text-default", "text-xs")).toBe("text-default text-xs");
  });

  it("merges conflicting size and radius tokens cleanly", () => {
    expect(cn("text-sm", "text-lg")).toBe("text-lg");
    expect(cn("rounded-sm", "rounded-lg")).toBe("rounded-lg");
    expect(cn("shadow-sm", "shadow-none")).toBe("shadow-none");
  });
});
