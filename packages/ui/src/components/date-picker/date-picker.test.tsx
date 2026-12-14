import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { format } from "date-fns";
import { afterEach, beforeAll, describe, expect, it, vi } from "vite-plus/test";

import { ConfigProvider } from "../config-provider";
import { enUS } from "../../config/locales";
import { DatePicker } from "./date-picker";
import type { DatePickerProps } from "./types";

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

function openCalendar(input: HTMLElement) {
  fireEvent.click(input);
}

function dayButton(isoDate: string): HTMLButtonElement | null {
  return document.querySelector(`button[data-date="${isoDate}"]`);
}

function ControlledHarness(props: Partial<DatePickerProps>) {
  const [value, setValue] = useState<Date | null>(null);
  return (
    <>
      <DatePicker
        value={value}
        onChange={setValue}
        defaultMonth={DEC_2026}
        placeholder="请选择日期"
        {...props}
      />
      <output data-testid="value">{value ? iso(value) : ""}</output>
    </>
  );
}

describe("DatePicker 选择", () => {
  it("受控模式：点击日期回传 Date 并关闭浮层", async () => {
    render(<ControlledHarness />);
    const input = screen.getByPlaceholderText("请选择日期") as HTMLInputElement;
    openCalendar(input);

    const grid = await screen.findByRole("grid");
    expect(grid).toBeDefined();

    fireEvent.click(dayButton("2026-12-15")!);

    await waitFor(() => {
      expect(screen.queryByRole("grid")).toBeNull();
    });
    expect(screen.getByTestId("value").textContent).toBe("2026-12-15");
    expect(input.value).toBe("2026-12-15");
  });

  it("非受控模式：defaultValue 初始化并可选新日期", async () => {
    render(<DatePicker defaultValue={d(1)} defaultMonth={DEC_2026} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.value).toBe("2026-12-01");

    openCalendar(input);
    await screen.findByRole("grid");
    fireEvent.click(dayButton("2026-12-20")!);

    await waitFor(() => {
      expect(input.value).toBe("2026-12-20");
    });
  });

  it("清除按钮清空值且不展开浮层", () => {
    const onChange = vi.fn<(value: Date | null) => void>();
    render(<DatePicker defaultValue={d(5)} defaultMonth={DEC_2026} onChange={onChange} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;

    fireEvent.mouseDown(screen.getByRole("button", { name: "清空" }));
    fireEvent.click(screen.getByRole("button", { name: "清空" }));

    expect(input.value).toBe("");
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.queryByRole("grid")).toBeNull();
  });

  it("showToday 选择今天", async () => {
    const onChange = vi.fn<(value: Date | null) => void>();
    render(<DatePicker showToday onChange={onChange} defaultMonth={DEC_2026} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;

    openCalendar(input);
    await screen.findByRole("grid");
    fireEvent.click(screen.getByRole("button", { name: "今天" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const firstCall = onChange.mock.calls[0];
    expect(iso(firstCall[0] as Date)).toBe(iso(new Date()));
    await waitFor(() => {
      expect(screen.queryByRole("grid")).toBeNull();
    });
  });

  it("支持英文本地化文案", async () => {
    render(
      <ConfigProvider locale={enUS}>
        <DatePicker defaultValue={d(5)} defaultMonth={DEC_2026} />
      </ConfigProvider>
    );
    expect(screen.getByRole("button", { name: "Clear" })).toBeDefined();
  });
});

describe("DatePicker 手动输入", () => {
  it("输入紧凑格式 20261213 后失焦提交", () => {
    const onChange = vi.fn<(value: Date | null) => void>();
    render(<DatePicker onChange={onChange} defaultMonth={DEC_2026} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;

    fireEvent.change(input, { target: { value: "20261213" } });
    fireEvent.blur(input);

    expect(input.value).toBe("2026-12-13");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(iso(onChange.mock.calls[0][0] as Date)).toBe("2026-12-13");
  });

  it("输入标准格式后失焦提交", () => {
    const onChange = vi.fn<(value: Date | null) => void>();
    render(<DatePicker onChange={onChange} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;

    fireEvent.change(input, { target: { value: "2026-12-08" } });
    fireEvent.blur(input);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(iso(onChange.mock.calls[0][0] as Date)).toBe("2026-12-08");
  });

  it("非法输入失焦回退到上一次有效值", () => {
    const onChange = vi.fn<(value: Date | null) => void>();
    render(<DatePicker defaultValue={d(3)} onChange={onChange} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.value).toBe("2026-12-03");

    fireEvent.change(input, { target: { value: "not-a-date" } });
    fireEvent.blur(input);
    expect(input.value).toBe("2026-12-03");

    fireEvent.change(input, { target: { value: "20261301" } });
    fireEvent.blur(input);
    expect(input.value).toBe("2026-12-03");
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("DatePicker 禁用规则", () => {
  it("minDate / maxDate / disabledDate 均生效", async () => {
    const onChange = vi.fn<(value: Date | null) => void>();
    render(
      <DatePicker
        onChange={onChange}
        defaultMonth={DEC_2026}
        minDate={d(10)}
        maxDate={d(20)}
        disabledDate={(date) => iso(date) === "2026-12-15"}
      />
    );
    const input = screen.getByRole("textbox") as HTMLInputElement;
    openCalendar(input);
    await screen.findByRole("grid");

    expect(dayButton("2026-12-05")!.disabled).toBe(true);
    expect(dayButton("2026-12-15")!.disabled).toBe(true);
    expect(dayButton("2026-12-25")!.disabled).toBe(true);
    expect(dayButton("2026-12-12")!.disabled).toBe(false);

    fireEvent.click(dayButton("2026-12-15")!);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("DatePicker 表单集成", () => {
  it("传入 name 时渲染隐藏 input 输出 ISO 字符串", () => {
    render(<DatePicker name="birthday" defaultValue={d(5)} />);
    const hidden = document.querySelector(
      'input[type="hidden"][name="birthday"]'
    ) as HTMLInputElement | null;
    expect(hidden).not.toBeNull();
    expect(hidden?.value).toBe("2026-12-05");
  });
});
