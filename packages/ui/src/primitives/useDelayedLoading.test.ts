import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { useDelayedLoading } from "./useDelayedLoading";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.clearAllTimers();
  vi.useRealTimers();
});

const DELAY = 150;

describe("useDelayedLoading", () => {
  it("快接口（小于 delay）不触发 Loading", () => {
    const { result, rerender } = renderHook(
      ({ loading }: { loading: boolean }) => useDelayedLoading(loading, DELAY),
      { initialProps: { loading: true } }
    );

    expect(result.current).toBe(false);

    // 尚未到达延迟点就结束请求：整个过程中都不应出现 Loading。
    act(() => {
      vi.advanceTimersByTime(DELAY - 50);
    });
    rerender({ loading: false });
    expect(result.current).toBe(false);

    act(() => {
      vi.advanceTimersByTime(DELAY + 500);
    });
    expect(result.current).toBe(false);
  });

  it("慢接口（大于 delay）正常触发 Loading", () => {
    const { result } = renderHook(
      ({ loading }: { loading: boolean }) => useDelayedLoading(loading, DELAY),
      { initialProps: { loading: true } }
    );

    expect(result.current).toBe(false);

    act(() => {
      vi.advanceTimersByTime(DELAY - 1);
    });
    expect(result.current).toBe(false);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(true);
  });

  it("loading 变回 false 后立即隐藏", () => {
    const { result, rerender } = renderHook(
      ({ loading }: { loading: boolean }) => useDelayedLoading(loading, DELAY),
      { initialProps: { loading: true } }
    );

    act(() => {
      vi.advanceTimersByTime(DELAY);
    });
    expect(result.current).toBe(true);

    rerender({ loading: false });
    expect(result.current).toBe(false);
  });

  it("卸载时清理挂起的定时器，不泄漏", () => {
    const { unmount } = renderHook(() => useDelayedLoading(true, DELAY));

    // 延迟期内只挂着一个计时器。
    expect(vi.getTimerCount()).toBe(1);

    unmount();

    // 卸载后不应残留任何计时器。
    expect(vi.getTimerCount()).toBe(0);
  });
});
