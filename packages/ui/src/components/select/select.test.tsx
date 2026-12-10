import { createRef, useState } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  ensurePointerEvent,
  mockRowLayout,
  rowTop,
  rowTransform,
  settle,
  useFakeMotionTimers,
  useRealMotionTimers,
} from "../../test/row-layout";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
} from "./index";

afterEach(() => {
  cleanup();
});

describe("Select", () => {
  it("resolves defaultValue label before popup opens and allows selecting a new option", async () => {
    const onValueChange = vi.fn<(value: string) => void>();

    render(
      <Select defaultValue="ngn" onValueChange={onValueChange}>
        <SelectTrigger aria-label="Currency" />
        <SelectContent>
          <SelectItem value="ngn">NGN - Nigerian Naira</SelectItem>
          <SelectItem value="usd">USD - US Dollar</SelectItem>
          <SelectItem value="ghs" disabled>
            GHS - Ghanaian Cedi
          </SelectItem>
        </SelectContent>
      </Select>
    );

    const trigger = screen.getByRole("combobox", { name: "Currency" });
    expect(trigger.textContent).toContain("NGN - Nigerian Naira");
    expect(trigger.dataset.variant).toBe("outline");
    expect(trigger.dataset.size).toBe("md");

    await act(async () => {
      fireEvent.click(trigger);
    });
    const usdOption = await screen.findByRole("option", { name: "USD - US Dollar" });
    await act(async () => {
      fireEvent.pointerDown(usdOption);
      fireEvent.pointerUp(usdOption);
      fireEvent.click(usdOption);
    });

    expect(onValueChange).toHaveBeenCalledWith("usd");
    expect(trigger.textContent).toContain("USD - US Dollar");
  });

  it("inherits compact density and supports error state", () => {
    const ref = createRef<HTMLButtonElement>();

    render(
      <ConfigProvider density="compact">
        <Select>
          <SelectTrigger ref={ref} aria-label="Country" error="Country is required" />
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Africa</SelectLabel>
              <SelectItem value="ng">Nigeria</SelectItem>
              <SelectSeparator />
              <SelectItem value="gh">Ghana</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </ConfigProvider>
    );

    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current?.dataset.size).toBe("sm");
    expect(ref.current?.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Country is required")).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Select defaultValue="ngn">
        <SelectTrigger aria-label="Settlement currency" />
        <SelectContent>
          <SelectItem value="ngn">NGN</SelectItem>
          <SelectItem value="usd">USD</SelectItem>
        </SelectContent>
      </Select>
    );

    await expectNoA11yViolations(container);
  });
});

function CurrencySelect(props: Partial<Parameters<typeof Select>[0]>) {
  return (
    <Select defaultValue="ngn" {...props}>
      <SelectTrigger aria-label="Currency" />
      <SelectContent>
        <SelectItem value="ngn">NGN</SelectItem>
        <SelectItem value="usd">USD</SelectItem>
        <SelectItem value="eur">EUR</SelectItem>
      </SelectContent>
    </Select>
  );
}

const trigger = () => screen.getByRole("combobox", { name: "Currency" });
const option = (name: string) => screen.getByRole("option", { name });
const tick = (ms = 50) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const selectionFill = () =>
  document.querySelector<HTMLElement>('[data-slot="select-selection-fill"]');
const hoverHighlight = () =>
  document.querySelector<HTMLElement>('[data-slot="fluid-hover-highlight"]');
const focusRing = () => document.querySelector<HTMLElement>('[data-slot="select-focus-ring"]');

function open() {
  act(() => {
    fireEvent.click(trigger());
  });
  tick();
}

function press(el: HTMLElement) {
  act(() => {
    fireEvent.pointerDown(el);
    fireEvent.pointerUp(el);
    fireEvent.click(el);
  });
}

function hover(el: HTMLElement) {
  const list = document.querySelector<HTMLElement>('[data-slot="select-list"]')!;
  act(() => {
    fireEvent.mouseEnter(list);
    fireEvent.mouseMove(el);
  });
  tick(20);
}

describe("Select 行为（对标 fluid-functionalism）", () => {
  let restoreLayout: () => void;

  beforeEach(() => {
    useFakeMotionTimers();
    ensurePointerEvent();
    restoreLayout = mockRowLayout();
  });

  afterEach(() => {
    cleanup();
    restoreLayout();
    useRealMotionTimers();
    vi.unstubAllGlobals();
  });

  it("S1 展开状态由 Select 持有：受控 open 时以外部状态为准", () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    function Controlled() {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <CurrencySelect
          open={isOpen}
          onOpenChange={(next) => {
            onOpenChange(next);
            setIsOpen(next);
          }}
        />
      );
    }
    render(<Controlled />);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    open();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(trigger().getAttribute("aria-expanded")).toBe("true");

    cleanup();
    render(<CurrencySelect open={false} onOpenChange={onOpenChange} />);
    open();
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("option")).toBeNull();
  });

  it("S2 选中后保持打开 300ms 再关闭，值立即更新", () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(<CurrencySelect onOpenChange={onOpenChange} />);
    open();
    press(option("USD"));

    expect(trigger().textContent).toContain("USD");
    tick(299);
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    tick(1);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("S2 确认窗口内按 Escape 立即关闭，且不再触发延迟关闭", () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(<CurrencySelect onOpenChange={onOpenChange} />);
    open();
    press(option("USD"));
    act(() => {
      fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    });
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    tick(400);
    expect(onOpenChange.mock.calls.filter(([v]) => v === false)).toHaveLength(1);
  });

  it("S2 确认窗口内再次选择会重新计时", () => {
    render(<CurrencySelect />);
    open();
    press(option("USD"));
    tick(200);
    press(option("EUR"));
    tick(250);
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    expect(trigger().textContent).toContain("EUR");
    tick(50);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
  });

  it("S3/S5 打开时铺护盾，点击外部立即关闭并卸载浮层", () => {
    render(<CurrencySelect />);
    open();
    const shield = document.querySelector<HTMLElement>('[data-slot="popup-shield"]');
    expect(shield).not.toBeNull();
    act(() => {
      fireEvent.pointerDown(shield!);
      fireEvent.mouseDown(shield!);
      fireEvent.click(shield!);
    });
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    tick(400);
    expect(document.querySelector('[data-slot="popup-shield"]')).toBeNull();
    expect(screen.queryByRole("option")).toBeNull();
  });

  it("S6/S14 指针悬停：悬停底落到该行，离开浮层后消失", () => {
    render(<CurrencySelect />);
    open();
    hover(option("EUR"));
    expect(hoverHighlight()?.getAttribute("data-state")).toBe("visible");
    expect(hoverHighlight()?.style.transform).toBe(rowTransform(2));

    act(() => {
      fireEvent.mouseLeave(document.querySelector('[data-slot="select-list"]')!);
    });
    expect(hoverHighlight()?.getAttribute("data-state")).toBe("hidden");
  });

  it("S6/S8 键盘移动焦点时悬停底跟随，行进入高亮态", () => {
    render(<CurrencySelect />);
    open();
    act(() => {
      option("USD").focus();
    });
    tick(20);
    expect(hoverHighlight()?.style.transform).toBe(rowTransform(1));
    act(() => {
      fireEvent.keyDown(option("USD"), { key: "ArrowDown" });
    });
    tick(20);
    expect(option("EUR").hasAttribute("data-highlighted")).toBe(true);
    expect(hoverHighlight()?.style.transform).toBe(rowTransform(2));
  });

  it("S7 悬停底与选项位于同一个滚动视口内，随列表一起滚动", () => {
    render(<CurrencySelect />);
    open();
    hover(option("USD"));
    const viewport = document.querySelector('[data-slot="scroll-area-viewport"]')!;
    expect(viewport.contains(hoverHighlight())).toBe(true);
    expect(viewport.contains(option("USD"))).toBe(true);
  });

  it("S8 键盘导航：Enter 选中高亮行", () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(<CurrencySelect onValueChange={onValueChange} />);
    open();
    act(() => {
      option("NGN").focus();
      fireEvent.keyDown(option("NGN"), { key: "ArrowDown" });
    });
    tick(20);
    act(() => {
      fireEvent.keyDown(option("USD"), { key: "Enter" });
    });
    expect(onValueChange).toHaveBeenCalledWith("usd");
    expect(trigger().textContent).toContain("USD");
  });

  it("S9 指针打开不显示焦点环；导航键后显示；指针进入浮层后清除", () => {
    render(<CurrencySelect />);
    open();
    act(() => {
      option("NGN").focus();
    });
    tick(20);
    expect(focusRing()).toBeNull();

    act(() => {
      fireEvent.keyDown(option("NGN"), { key: "ArrowDown" });
      option("USD").focus();
    });
    tick(20);
    expect(focusRing()?.style.transform).toBe(`translate3d(2px, ${rowTop(1) - 2}px, 0)`);

    act(() => {
      fireEvent.mouseEnter(document.querySelector('[data-slot="select-popup"]')!);
    });
    expect(focusRing()).toBeNull();
  });

  it("S10 选中底打开即贴在已选行，会话内改值后移到新行", () => {
    render(<CurrencySelect />);
    open();
    tick(50);
    expect(selectionFill()?.style.transform).toBe(rowTransform(0));
    press(option("EUR"));
    tick(50);
    expect(selectionFill()?.style.transform).toBe(rowTransform(2));
  });

  it("S11 关闭即清空悬停底，重新打开不会停在上次悬停的行", () => {
    render(<CurrencySelect />);
    open();
    hover(option("EUR"));
    expect(hoverHighlight()?.style.transform).toBe(rowTransform(2));
    act(() => {
      fireEvent.keyDown(option("EUR"), { key: "Escape" });
    });
    expect(hoverHighlight()?.getAttribute("data-state") ?? "hidden").toBe("hidden");
    tick(400);
    open();
    tick(50);
    const highlight = hoverHighlight();
    expect(
      highlight?.getAttribute("data-state") === "visible" && highlight.style.transform
    ).not.toBe(rowTransform(2));
  });

  it("S12 每次打开重新测量，行尺寸变化后选中底使用新位置", () => {
    render(<CurrencySelect defaultValue="usd" />);
    open();
    tick(50);
    expect(selectionFill()?.style.height).toBe("32px");
    act(() => {
      fireEvent.keyDown(option("USD"), { key: "Escape" });
    });
    tick(400);
    restoreLayout();
    restoreLayout = mockRowLayout({ rowHeight: 40 });
    open();
    tick(50);
    expect(selectionFill()?.style.height).toBe("40px");
    expect(selectionFill()?.style.transform).toBe("translate3d(4px, 46px, 0)");
  });

  it("S13 行未完成测量前不绘制选中底", () => {
    restoreLayout();
    restoreLayout = () => {};
    render(<CurrencySelect />);
    open();
    tick(100);
    expect(selectionFill()).toBeNull();
  });

  it("S15 默认选中行直接显示完成的勾，新选中行从无到有描绘", async () => {
    useRealMotionTimers();
    render(<CurrencySelect />);
    act(() => {
      fireEvent.click(trigger());
    });
    await settle(50);
    const check = (name: string) =>
      option(name).querySelector('[data-slot="select-item-check"] path');
    expect(check("NGN")?.getAttribute("stroke-dasharray")).toBe("1 1");
    press(option("USD"));
    expect(check("USD")?.getAttribute("stroke-dasharray")).toBe("0 1");
    await settle(150);
    expect(check("USD")?.getAttribute("stroke-dasharray")).toBe("1 1");
    expect(check("NGN")).toBeNull();
  });
});
