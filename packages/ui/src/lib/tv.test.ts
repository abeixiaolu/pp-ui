import { describe, expect, it } from "vite-plus/test";
import { tv } from "./tv";

describe("tv merge config", () => {
  it("merges Tailwind classes cleanly", () => {
    const sample = tv({
      base: "rounded-sm text-sm shadow-sm",
    });

    const merged = sample({ className: "rounded-md text-lg shadow-lg" });
    expect(merged).toContain("text-lg");
    expect(merged).not.toContain("text-sm");
    expect(merged).toContain("rounded-md");
    expect(merged).not.toContain("rounded-sm");
    expect(merged).toContain("shadow-lg");
    expect(merged).not.toContain("shadow-sm");
  });
});
