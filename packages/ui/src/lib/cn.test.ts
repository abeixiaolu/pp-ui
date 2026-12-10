import { describe, expect, it } from "vite-plus/test";
import { cn } from "./cn";

describe("cn", () => {
  it("preserves typography token alongside text color token", () => {
    expect(cn("text-sm", "text-foreground")).toBe("text-sm text-foreground");
    expect(cn("text-foreground", "text-xs")).toBe("text-foreground text-xs");
  });

  it("merges conflicting size and radius tokens cleanly", () => {
    expect(cn("text-sm", "text-lg")).toBe("text-lg");
    expect(cn("rounded-sm", "rounded-lg")).toBe("rounded-lg");
    expect(cn("shadow-sm", "shadow-none")).toBe("shadow-none");
  });
});
