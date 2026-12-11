import { describe, expect, it } from "vite-plus/test";
import { exitFallbackMs, spring } from "./springs";

describe("springs", () => {
  it("暴露三档进入 spring 与配对 exit", () => {
    expect(spring.fast).toMatchObject({
      type: "spring",
      duration: 0.08,
      bounce: 0,
      exit: { duration: 0.06 },
    });
    expect(spring.moderate).toMatchObject({
      type: "spring",
      duration: 0.16,
      bounce: 0,
      exit: { duration: 0.12 },
    });
    expect(spring.slow).toMatchObject({
      type: "spring",
      duration: 0.24,
      bounce: 0.12,
      exit: { duration: 0.16 },
    });
  });

  it("exitFallbackMs 为 exit 时长加 100ms 缓冲", () => {
    expect(exitFallbackMs(spring.fast)).toBe(160);
    expect(exitFallbackMs(spring.moderate)).toBe(220);
    expect(exitFallbackMs(spring.slow)).toBe(260);
  });
});
