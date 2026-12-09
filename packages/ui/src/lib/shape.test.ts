import { describe, expect, it } from "vite-plus/test";
import { nestedRadius, resolvePopupShape, shapeMap } from "./shape";

describe("shape roles", () => {
  it("keeps default container concentric around a 4px inset", () => {
    expect(shapeMap.default.containerRadius).toBe(shapeMap.default.inputRadius + 4);
  });

  it("keeps pill container concentric around a 4px inset", () => {
    expect(shapeMap.pill.containerRadius).toBe(shapeMap.pill.inputRadius + 4);
  });

  it("caps popup shape at default unless sharp", () => {
    expect(resolvePopupShape("pill")).toBe("default");
    expect(resolvePopupShape("default")).toBe("default");
    expect(resolvePopupShape("sharp")).toBe("sharp");
  });

  it("derives nested radii and clamps at zero", () => {
    expect(nestedRadius(24, 4)).toBe(20);
    expect(nestedRadius(6, 10)).toBe(0);
  });
});
