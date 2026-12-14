import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { format } from "date-fns";
import { afterEach, beforeAll, describe, expect, it, vi } from "vite-plus/test";

import { DateRangePicker } from "./date-range-picker";
import type { DateRange } from "./types";

beforeAll(() => {
  if (!window.PointerEvent) {
    window.PointerEvent = MouseEvent as unknown as typeof PointerEvent;
  }
  if (!globalThis.ResizeObserver) {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
  if (!globalThis.IntersectionObserver) {
    globalThis.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    } as unknown as typeof IntersectionObserver;
  }
  if (!window.matchMedia) {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  }
});

afterEach(() => {
  cleanup();
});

const DEC_2026 = new Date(2026, 11, 1);

function d(day: number) {
  return new Date(2026, 11, day);
}

function iso(date: Date) {
  return format(date, "yyyy-MM-dd");
}

function dayButton(isoDate: string): HTMLButtonElement | null {
  return document.querySelector(`button[data-date="${isoDate}"]`);
}

async function openRange() {
  const from = screen.getByPlaceholderText("开始日期") as HTMLInputElement;
  fireEvent.click(from);
  await screen.findAllByRole("grid");
  return from;
}

function RangeHarness() {
  const [value, setValue] = useState<DateRange | null>({ from: d(1), to: d(5) });
  return (
    <>
      <DateRangePicker value={value} onChange={setValue} defaultMonth={DEC_2026} />
      <output data-testid="value">
        {value?.from && value?.to ? `${iso(value.from)}~${iso(value.to)}` : ""}
      </output>
    </>
  );
}

describe("DateRangePicker 范围选择", () => {
  it("双月面板选齐起止后提交并关闭", async () => {
    const onChange = vi.fn<(value: DateRange | null) => void>();
    render(<DateRangePicker onChange={onChange} defaultMonth={DEC_2026} />);
    const from = await openRange();

    const grids = screen.getAllByRole("grid");
    expect(grids.length).toBe(2);

    fireEvent.click(dayButton("2026-12-10")!);
    fireEvent.click(dayButton("2026-12-20")!);

    await waitFor(() => {
      expect(screen.queryByRole("grid")).toBeNull();
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    const range = onChange.mock.calls[0][0] as DateRange;
    expect(iso(range.from as Date)).toBe("2026-12-10");
    expect(iso(range.to as Date)).toBe("2026-12-20");
    expect(from.value).toBe("2026-12-10");
  });

  it("草稿态关闭（Esc）丢弃未提交选择并回滚", async () => {
    render(<RangeHarness />);
    await openRange();

    fireEvent.click(dayButton("2026-12-15")!);
    // 尚未选齐，不应提交。
    expect(screen.getByTestId("value").textContent).toBe("2026-12-01~2026-12-05");

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("grid")).toBeNull();
    });

    expect(screen.getByTestId("value").textContent).toBe("2026-12-01~2026-12-05");
    expect((screen.getByPlaceholderText("开始日期") as HTMLInputElement).value).toBe("2026-12-01");
    expect((screen.getByPlaceholderText("结束日期") as HTMLInputElement).value).toBe("2026-12-05");
  });

  it("maxSpanDays 选定起点后动态禁用超范围日期", async () => {
    const onChange = vi.fn<(value: DateRange | null) => void>();
    render(<DateRangePicker maxSpanDays={5} onChange={onChange} defaultMonth={DEC_2026} />);
    await openRange();

    fireEvent.click(dayButton("2026-12-10")!);

    expect(dayButton("2026-12-20")!.disabled).toBe(true);
    expect(dayButton("2026-12-16")!.disabled).toBe(true);
    expect(dayButton("2026-12-14")!.disabled).toBe(false);

    fireEvent.click(dayButton("2026-12-20")!);
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(dayButton("2026-12-14")!);
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(1);
    });
    const range = onChange.mock.calls[0][0] as DateRange;
    expect(iso(range.from as Date)).toBe("2026-12-10");
    expect(iso(range.to as Date)).toBe("2026-12-14");
  });

  it("范围预览接入 fluid hover：预览层与单格高亮同存，锚点保持选中样式", async () => {
    render(<DateRangePicker defaultMonth={new Date(2024, 5, 1)} />);
    await openRange();

    fireEvent.click(dayButton("2024-06-10")!);

    // 预览期间 FluidHoverHighlight 保持挂载（不卸载），预览连接层同时存在。
    await waitFor(() => {
      expect(document.querySelector("[data-slot='range-hover-preview']")).not.toBeNull();
    });
    // 锚点保持与已选范围一致的 bg-primary / text-on-primary，不改成浅色或透明。
    const anchorClassName = dayButton("2024-06-10")!.className;
    expect(anchorClassName).toContain("bg-primary");
    expect(anchorClassName).toContain("text-on-primary");
  });
});

describe("DateRangePicker 预设与确认", () => {
  it("点击预设点击瞬间求值并提交关闭", async () => {
    const onChange = vi.fn<(value: DateRange | null) => void>();
    const valueFn = vi.fn<() => DateRange>(() => ({ from: d(1), to: d(31) }));
    render(
      <DateRangePicker
        onChange={onChange}
        defaultMonth={DEC_2026}
        presets={[{ label: "本月", value: valueFn }]}
      />
    );
    await openRange();

    fireEvent.click(screen.getByRole("button", { name: "本月" }));

    expect(valueFn).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
    const range = onChange.mock.calls[0][0] as DateRange;
    expect(iso(range.from as Date)).toBe("2026-12-01");
    expect(iso(range.to as Date)).toBe("2026-12-31");
    await waitFor(() => {
      expect(screen.queryByRole("grid")).toBeNull();
    });
  });

  it("needConfirm 时需点击确定才提交", async () => {
    const onChange = vi.fn<(value: DateRange | null) => void>();
    render(<DateRangePicker needConfirm onChange={onChange} defaultMonth={DEC_2026} />);
    await openRange();

    fireEvent.click(dayButton("2026-12-10")!);
    fireEvent.click(dayButton("2026-12-20")!);

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getAllByRole("grid").length).toBe(2);

    fireEvent.click(screen.getByRole("button", { name: "确定" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const range = onChange.mock.calls[0][0] as DateRange;
    expect(iso(range.from as Date)).toBe("2026-12-10");
    expect(iso(range.to as Date)).toBe("2026-12-20");
    await waitFor(() => {
      expect(screen.queryByRole("grid")).toBeNull();
    });
  });
});

describe("DateRangePicker 表单集成", () => {
  it("传入 name 时为起止日期各渲染一个隐藏 input", () => {
    render(<DateRangePicker name="stay" defaultValue={{ from: d(1), to: d(5) }} />);
    const from = document.querySelector(
      'input[type="hidden"][name="stay"]'
    ) as HTMLInputElement | null;
    const to = document.querySelector(
      'input[type="hidden"][name="stayEnd"]'
    ) as HTMLInputElement | null;
    expect(from?.value).toBe("2026-12-01");
    expect(to?.value).toBe("2026-12-05");
  });
});
