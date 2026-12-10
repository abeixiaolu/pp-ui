import { describe, expect, it } from "vite-plus/test";
import { tv } from "./tv";

describe("tv merge config", () => {
  it("merges custom pp font-size and radius groups", () => {
    const recipe = tv({
      slots: {
        root: "text-pp-sm rounded-pp-sm shadow-pp-sm",
      },
    });
    const merged = recipe().root({ class: "text-pp-lg rounded-pp-md shadow-pp-lg" });
    expect(merged).toContain("text-pp-lg");
    expect(merged).not.toContain("text-pp-sm");
    expect(merged).toContain("rounded-pp-md");
    expect(merged).not.toContain("rounded-pp-sm");
    expect(merged).toContain("shadow-pp-lg");
    expect(merged).not.toContain("shadow-pp-sm");
  });
});
