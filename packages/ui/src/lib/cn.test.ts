import { describe, expect, it } from "vite-plus/test";
import { cn } from "./cn";

describe("cn", () => {
  it("preserves custom typography token alongside text color token", () => {
    expect(cn("text-pp-md", "text-main")).toBe("text-pp-md text-main");
    expect(cn("text-main", "text-pp-sm")).toBe("text-main text-pp-sm");
  });

  it("merges conflicting custom typography tokens", () => {
    expect(cn("text-pp-md", "text-pp-lg")).toBe("text-pp-lg");
    expect(cn("text-pp-md", "text-sm")).toBe("text-sm");
  });

  it("merges custom radius and shadow tokens cleanly", () => {
    expect(cn("rounded-pp-sm", "rounded-pp-lg")).toBe("rounded-pp-lg");
    expect(cn("shadow-pp-sm", "shadow-none")).toBe("shadow-none");
  });
});
