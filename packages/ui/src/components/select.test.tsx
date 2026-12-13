import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vite-plus/test";

import { ConfigProvider } from "../config/config-provider";
import { enUS } from "../config/locales";
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type SelectSize,
  type SelectVariant,
} from "./select";

beforeAll(() => {
  if (!globalThis.ResizeObserver) {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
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

function classesOf(element: Element) {
  return element.className.split(/\s+/);
}

interface StatusSelectProps {
  defaultValue?: string;
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  size?: SelectSize | "default";
  variant?: SelectVariant;
  allowClear?: boolean;
  loading?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  "aria-invalid"?: boolean | "true" | "false";
  onOpenChange?: (open: boolean) => void;
}

const statusItems = [
  { label: "审批中", value: "pending" },
  { label: "已通过", value: "approved" },
  { label: "已驳回", value: "rejected" },
] as const;

function StatusSelect({
  defaultValue = "pending",
  value,
  onValueChange,
  size,
  variant,
  allowClear,
  loading,
  disabled,
  readOnly,
  className,
  "aria-invalid": ariaInvalid,
  onOpenChange,
}: StatusSelectProps) {
  return (
    <Select
      items={statusItems}
      defaultValue={defaultValue}
      value={value}
      onValueChange={onValueChange}
      onOpenChange={onOpenChange ? (open) => onOpenChange(open) : undefined}
      disabled={disabled}
      readOnly={readOnly}
    >
      <SelectTrigger
        data-testid="trigger"
        aria-label="审批状态"
        aria-invalid={ariaInvalid}
        size={size}
        variant={variant}
        allowClear={allowClear}
        loading={loading}
        disabled={disabled}
        className={className}
      >
        <SelectValue placeholder="请选择状态" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="pending">审批中</SelectItem>
        <SelectItem value="approved">已通过</SelectItem>
        <SelectItem value="rejected">已驳回</SelectItem>
      </SelectContent>
    </Select>
  );
}

async function openAndPick(optionName: string) {
  fireEvent.click(screen.getByTestId("trigger"));
  const option = await screen.findByRole("option", { name: optionName });
  fireEvent.pointerDown(option, { pointerType: "mouse" });
  fireEvent.click(option);
}

describe("Select basic usage", () => {
  it("renders the uncontrolled default value and updates after picking an option", async () => {
    render(<StatusSelect />);

    expect(screen.getByTestId("trigger").textContent).toContain("审批中");

    await openAndPick("已通过");
    await waitFor(() => {
      expect(screen.getByTestId("trigger").textContent).toContain("已通过");
    });
  });

  it("notifies a controlled caller through onValueChange", async () => {
    const onValueChange = vi.fn<(value: string | null) => void>();

    function ControlledSelect() {
      const [value, setValue] = useState<string | null>("pending");
      return (
        <>
          <StatusSelect
            value={value}
            onValueChange={(next) => {
              setValue(next);
              onValueChange(next);
            }}
          />
          <output data-testid="value">{value ?? "null"}</output>
        </>
      );
    }

    render(<ControlledSelect />);
    await openAndPick("已驳回");

    expect(onValueChange).toHaveBeenCalled();
    expect(onValueChange.mock.calls.at(-1)?.[0]).toBe("rejected");
    expect(screen.getByTestId("value").textContent).toBe("rejected");
    expect(screen.getByTestId("trigger").textContent).toContain("已驳回");
  });
});

describe("Select confirmation", () => {
  it("holds the popup open for the acknowledgment window after a pick", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(<StatusSelect onOpenChange={onOpenChange} />);

    fireEvent.click(screen.getByTestId("trigger"));
    expect(onOpenChange.mock.calls.at(-1)?.[0]).toBe(true);

    const option = await screen.findByRole("option", { name: "已通过" });
    fireEvent.pointerDown(option, { pointerType: "mouse" });
    fireEvent.click(option);

    // 选中后先等待勾与背景完成，外部此时仍收到打开的视觉状态。
    expect(onOpenChange.mock.calls.at(-1)?.[0]).toBe(true);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 260));
    });
    expect(onOpenChange.mock.calls.at(-1)?.[0]).toBe(true);

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 120));
    });
    expect(onOpenChange.mock.calls.at(-1)?.[0]).toBe(false);
  });

  it("closes immediately on Escape and cancels a pending acknowledgment", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(<StatusSelect onOpenChange={onOpenChange} />);

    fireEvent.click(screen.getByTestId("trigger"));
    const option = await screen.findByRole("option", { name: "已通过" });
    fireEvent.pointerDown(option, { pointerType: "mouse" });
    fireEvent.click(option);
    expect(onOpenChange.mock.calls.at(-1)?.[0]).toBe(true);

    fireEvent.keyDown(document.body, { key: "Escape" });
    await waitFor(() => {
      expect(onOpenChange.mock.calls.at(-1)?.[0]).toBe(false);
    });
  });
});

describe("SelectTrigger size", () => {
  it("maps sm/md/lg to shared heights and accepts the legacy default value", () => {
    const { rerender } = render(<StatusSelect />);
    const trigger = screen.getByTestId("trigger");

    expect(trigger.getAttribute("data-size")).toBe("md");
    expect(classesOf(trigger)).toContain("h-control-md");

    rerender(<StatusSelect size="sm" />);
    expect(trigger.getAttribute("data-size")).toBe("sm");
    expect(classesOf(trigger)).toContain("h-control-sm");

    rerender(<StatusSelect size="lg" />);
    expect(trigger.getAttribute("data-size")).toBe("lg");
    expect(classesOf(trigger)).toContain("h-control-lg");

    rerender(<StatusSelect size="default" />);
    expect(trigger.getAttribute("data-size")).toBe("md");
    expect(classesOf(trigger)).toContain("h-control-md");
  });
});

describe("SelectTrigger variants", () => {
  it("defaults to outlined and exposes data-variant plus shape classes", () => {
    const { rerender } = render(<StatusSelect />);
    const trigger = screen.getByTestId("trigger");

    expect(trigger.getAttribute("data-variant")).toBe("outlined");
    expect(classesOf(trigger)).toEqual(
      expect.arrayContaining(["rounded-control", "border-default", "bg-transparent"])
    );

    rerender(<StatusSelect variant="filled" />);
    expect(trigger.getAttribute("data-variant")).toBe("filled");
    expect(classesOf(trigger)).toEqual(
      expect.arrayContaining([
        "border-transparent",
        "bg-fill-tertiary",
        "hover:bg-fill-secondary",
        "data-popup-open:border-focus",
        "disabled:bg-fill-quaternary",
      ])
    );
    expect(classesOf(trigger)).not.toContain("border-default");

    rerender(<StatusSelect variant="borderless" />);
    expect(trigger.getAttribute("data-variant")).toBe("borderless");
    expect(classesOf(trigger)).toEqual(
      expect.arrayContaining([
        "border-transparent",
        "bg-transparent",
        "shadow-none",
        "hover:bg-fill-tertiary",
        "data-popup-open:bg-fill-secondary",
        "disabled:bg-fill-quaternary",
      ])
    );

    rerender(<StatusSelect variant="underlined" />);
    expect(trigger.getAttribute("data-variant")).toBe("underlined");
    expect(classesOf(trigger)).toEqual(
      expect.arrayContaining([
        "rounded-none",
        "border-x-0",
        "border-t-0",
        "border-b-default",
        "data-popup-open:border-b-focus",
        "aria-invalid:border-b-error",
        "disabled:bg-fill-quaternary",
      ])
    );
  });
});

describe("SelectTrigger allowClear", () => {
  it("does not render a clear button for empty, disabled or read-only selects", () => {
    const { rerender } = render(<StatusSelect allowClear value={null} onValueChange={() => {}} />);
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();

    rerender(<StatusSelect allowClear disabled value="pending" onValueChange={() => {}} />);
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();

    rerender(<StatusSelect allowClear readOnly value="pending" onValueChange={() => {}} />);
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });

  it("renders the clear button as a sibling of the trigger button, never nested", () => {
    render(<StatusSelect allowClear />);
    const trigger = screen.getByTestId("trigger");
    const clear = screen.getByRole("button", { name: "清空" });

    expect(clear.parentElement?.getAttribute("data-slot")).toBe("select-trigger-wrapper");
    expect(trigger.contains(clear)).toBe(false);
    expect(clear.parentElement?.querySelectorAll("button").length).toBe(2);
  });

  it("places the clear button to the left of the chevron without shrinking the value area", () => {
    render(<StatusSelect allowClear />);
    const trigger = screen.getByTestId("trigger");
    const clear = screen.getByRole("button", { name: "清空" });
    const chevron = trigger.querySelector("[data-icon='ChevronDownIcon']");
    const clearClasses = classesOf(clear);
    const chevronClasses = (chevron?.getAttribute("class") ?? "").split(/\s+/);

    // 箭头贴右内边距；清除按钮落在箭头左侧的预留间距里。
    expect(clearClasses).toContain("right-[30px]");
    expect(chevronClasses).toContain("ml-[22px]");
    expect(classesOf(trigger)).not.toContain("pr-11");
  });

  it("clears a single value, reports null and keeps the popup closed", () => {
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(<StatusSelect allowClear onValueChange={onValueChange} />);

    const clear = screen.getByRole("button", { name: "清空" });
    fireEvent.mouseDown(clear);
    fireEvent.click(clear);

    expect(onValueChange.mock.calls.at(-1)?.[0]).toBeNull();
    expect(screen.queryByRole("option")).toBeNull();
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
    expect(screen.getByTestId("trigger").textContent).toContain("请选择状态");
  });

  it("takes the accessible name from the active locale", () => {
    render(
      <ConfigProvider locale={enUS}>
        <StatusSelect allowClear />
      </ConfigProvider>
    );

    expect(screen.getByRole("button", { name: "Clear" })).toBeDefined();
  });

  it("copies width utilities to the wrapper so the clear button stays aligned", () => {
    render(<StatusSelect allowClear className="w-72" />);
    const wrapper = screen.getByTestId("trigger").parentElement as Element;

    expect(wrapper.getAttribute("data-slot")).toBe("select-trigger-wrapper");
    expect(classesOf(wrapper)).toContain("w-72");
    expect(classesOf(wrapper)).toContain("min-w-0");
  });
});

describe("SelectTrigger loading and states", () => {
  it("sets aria-busy and swaps the chevron for a spinner", () => {
    const { rerender } = render(<StatusSelect loading />);
    const trigger = screen.getByTestId("trigger");

    expect(trigger.getAttribute("aria-busy")).toBe("true");
    expect(trigger.querySelector("[data-icon='LoaderCircleIcon']")).not.toBeNull();
    expect(
      trigger.querySelector("[data-icon='LoaderCircleIcon']")?.getAttribute("class")
    ).toContain("animate-spin");

    rerender(<StatusSelect />);
    expect(trigger.getAttribute("aria-busy")).toBeNull();
    expect(trigger.querySelector("[data-icon='LoaderCircleIcon']")).toBeNull();
  });

  it("uses the disabled surface instead of opacity", () => {
    render(<StatusSelect disabled />);
    const trigger = screen.getByTestId("trigger");
    const classes = classesOf(trigger);

    expect((trigger as HTMLButtonElement).disabled).toBe(true);
    expect(classes).toEqual(
      expect.arrayContaining([
        "disabled:bg-fill-quaternary",
        "disabled:text-tertiary",
        "disabled:pointer-events-none",
        "disabled:cursor-not-allowed",
      ])
    );
    expect(classes).not.toContain("disabled:opacity-50");
  });

  it("supports readOnly and aria-invalid", () => {
    render(<StatusSelect readOnly aria-invalid="true" />);
    const trigger = screen.getByTestId("trigger");

    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    expect(classesOf(trigger)).toEqual(
      expect.arrayContaining([
        "aria-invalid:border-error",
        "aria-invalid:ring-3",
        "aria-invalid:ring-error/20",
      ])
    );
  });
});

describe("Select composition", () => {
  it("renders groups, labels, separators and the empty state", async () => {
    render(
      <Select defaultValue="pending">
        <SelectTrigger data-testid="trigger" aria-label="审批状态">
          <SelectValue placeholder="请选择状态" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>待处理</SelectLabel>
            <SelectItem value="pending">审批中</SelectItem>
            <SelectSeparator />
          </SelectGroup>
          <SelectEmpty />
        </SelectContent>
      </Select>
    );

    fireEvent.click(screen.getByTestId("trigger"));

    expect(await screen.findByText("待处理")).toBeDefined();
    expect(screen.getByRole("option", { name: "审批中" })).toBeDefined();
    expect(screen.getByText("暂无数据")).toBeDefined();
    expect(document.querySelector("[data-slot='select-separator']")).not.toBeNull();
    expect(document.querySelector("[data-slot='select-empty']")).not.toBeNull();
  });

  it("uses primary active text and a fixed check slot per row without a selection background", async () => {
    render(<StatusSelect />);
    fireEvent.click(screen.getByTestId("trigger"));

    const popup = await waitFor(() => {
      const found = document.querySelector("[data-slot='select-content']");
      if (!found) throw new Error("popup not found");
      return found;
    });

    expect(classesOf(popup)).toEqual(expect.arrayContaining(["bg-elevated", "isolate", "z-50"]));
    expect(popup.className).not.toContain("bg-elevated/");
    expect(popup.className).not.toContain("backdrop-blur");

    // 激活项不再绘制任何选中底色，只靠主色文字 + medium 字重 + 末尾勾选表达选中。
    const selected = screen.getByRole("option", { name: "审批中" });
    expect(classesOf(selected)).not.toContain("data-[selected]:bg-primary-bg");
    expect(classesOf(selected)).not.toContain("data-[selected]:bg-fill-tertiary");
    expect(classesOf(selected)).toEqual(
      expect.arrayContaining(["data-[selected]:font-medium", "data-[selected]:text-primary"])
    );
    expect(document.querySelector("[data-slot='select-selection-background']")).toBeNull();

    // 勾选容器每行常驻且固定尺寸，选中状态只控制 SVG 的出现。
    for (const option of screen.getAllByRole("option")) {
      const checkSlot = option.querySelector("[data-slot='select-item-check']");
      expect(checkSlot).not.toBeNull();
      expect(classesOf(checkSlot as Element)).toEqual(
        expect.arrayContaining(["size-4", "right-2"])
      );
    }
    expect(
      selected.querySelector("[data-slot='select-item-check'] svg path")?.getAttribute("d")
    ).toBe("M4 12L9 17L20 6");
  });

  it("positions the popup below the trigger and aligns to the start by default", async () => {
    render(<StatusSelect />);
    fireEvent.click(screen.getByTestId("trigger"));

    const content = await screen.findByRole("option", { name: "审批中" });
    const popup = document.querySelector("[data-slot='select-content']") as Element;
    const positioner = popup.parentElement as Element;

    expect(content).toBeDefined();
    expect(popup.getAttribute("data-align-trigger")).toBe("false");
    expect(popup.getAttribute("data-align")).toBe("start");
    expect(positioner.getAttribute("data-align")).toBe("start");
    expect(positioner.getAttribute("data-side")).toBe("bottom");
  });

  it("allows callers to override the popup alignment", async () => {
    render(
      <Select>
        <SelectTrigger aria-label="审批状态">
          <SelectValue placeholder="请选择状态" />
        </SelectTrigger>
        <SelectContent align="end" alignItemWithTrigger>
          <SelectItem value="pending">审批中</SelectItem>
        </SelectContent>
      </Select>
    );

    fireEvent.click(screen.getByRole("combobox", { name: "审批状态" }));
    const popup = await waitFor(() => {
      const found = document.querySelector("[data-slot='select-content']");
      if (!found) throw new Error("popup not found");
      return found;
    });

    expect(popup.getAttribute("data-align")).toBe("end");
    expect(popup.getAttribute("data-align-trigger")).toBe("true");
  });
});

describe("SelectItem", () => {
  it("truncates long option text and highlights the selected item", async () => {
    render(
      <Select defaultValue="long">
        <SelectTrigger data-testid="trigger" aria-label="商户">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="long">深圳市南山区科技园超长商户名称测试股份有限公司</SelectItem>
        </SelectContent>
      </Select>
    );

    fireEvent.click(screen.getByTestId("trigger"));
    const option = await screen.findByRole("option");

    expect(classesOf(option)).toEqual(
      expect.arrayContaining([
        "data-[selected]:font-medium",
        "data-[selected]:text-primary",
        "data-[selected]:[&_svg]:stroke-2",
        "[&_svg]:stroke-[1.5]",
      ])
    );
    expect(classesOf(option)).not.toContain("data-[selected]:bg-primary-bg");
    expect(option.getAttribute("data-selected")).not.toBeNull();

    const itemText = option.querySelector("[data-slot='select-item-text']") as Element | null;
    const textClasses = itemText ? classesOf(itemText) : [];
    expect(textClasses).toEqual(expect.arrayContaining(["min-w-0", "flex-1", "truncate"]));
    expect(textClasses).not.toContain("whitespace-nowrap");
    expect(textClasses).not.toContain("shrink-0");
  });
});
