import { createRef, useState } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  ensurePointerEvent,
  mockRowLayout,
  ROW,
  rowTop,
  rowTransform,
  settle,
  useFakeMotionTimers,
  useRealMotionTimers,
} from "../../test/row-layout";
import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  type ComboboxItemData,
} from "./index";

afterEach(() => {
  cleanup();
});

const CURRENCIES = [
  { value: "ngn", label: "NGN - Nigerian Naira" },
  { value: "usd", label: "USD - US Dollar" },
  { value: "eur", label: "EUR - Euro" },
];

function MultiHarness() {
  const [items, setItems] = useState<ComboboxItemData[]>(["NGN", "USD"]);
  const [values, setValues] = useState<string[]>(["NGN"]);

  return (
    <ConfigProvider density="compact">
      <Combobox
        multiple
        items={items}
        value={values}
        onValueChange={setValues}
        onCreate={(query) => {
          setItems((prev) => [...prev, query]);
          return query;
        }}
      >
        <ComboboxChips aria-label="Currencies" clearable />
        <ComboboxContent>
          <ComboboxEmpty />
          <ComboboxList>
            {(item) => {
              const val = typeof item === "string" ? item : item.value;
              return (
                <ComboboxItem key={val} value={val}>
                  {val}
                </ComboboxItem>
              );
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </ConfigProvider>
  );
}

describe("Combobox", () => {
  it("filters items as the user types and selects an option", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    const ref = createRef<HTMLInputElement>();

    render(
      <Combobox items={CURRENCIES} onValueChange={onValueChange}>
        <ComboboxInput ref={ref} aria-label="Currency" clearable />
        <ComboboxContent>
          <ComboboxEmpty>No currency found</ComboboxEmpty>
          <ComboboxList>
            {(item) => {
              const obj = typeof item === "string" ? { value: item, label: item } : item;
              return (
                <ComboboxItem key={obj.value} value={obj.value}>
                  {obj.label}
                </ComboboxItem>
              );
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    const input = screen.getByRole("combobox", { name: "Currency" });
    await act(async () => {
      input.focus();
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.change(input, { target: { value: "Dollar" } });
    });

    const usdOption = await screen.findByRole("option", { name: "USD - US Dollar" });
    expect(screen.queryByRole("option", { name: "EUR - Euro" })).toBeNull();

    await act(async () => {
      fireEvent.click(usdOption);
    });
    expect(onValueChange).toHaveBeenCalledWith("usd");
  });

  it("supports multiple selection with chips and create option", async () => {
    render(<MultiHarness />);

    const chips = document.querySelector('[data-slot="combobox-chips"]') as HTMLElement;
    expect(chips.dataset.size).toBe("sm");
    expect(screen.getByText("NGN")).toBeTruthy();

    const input = screen.getByRole("combobox", { name: "Currencies" });
    await act(async () => {
      input.focus();
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.change(input, { target: { value: "KES" } });
    });

    const createOption = await screen.findByRole("option", { name: /KES/ });
    await act(async () => {
      fireEvent.click(createOption);
    });
    expect(screen.getByText("KES")).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Combobox items={CURRENCIES} defaultValue="ngn">
        <ComboboxInput aria-label="Settlement currency" />
        <ComboboxContent>
          <ComboboxEmpty />
          <ComboboxList>
            {(item) => {
              const obj = typeof item === "string" ? { value: item, label: item } : item;
              return (
                <ComboboxItem key={obj.value} value={obj.value}>
                  {obj.label}
                </ComboboxItem>
              );
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );

    await expectNoA11yViolations(container);
  });
});

const FRUITS = ["Apple", "Banana", "Cherry", "Date"];

type HarnessProps = Partial<Parameters<typeof Combobox<ComboboxItemData, boolean>>[0]> & {
  chips?: boolean;
};

function FruitCombobox({ chips, ...props }: HarnessProps) {
  const Field = chips ? ComboboxChips : ComboboxInput;
  return (
    <Combobox items={FRUITS} {...props}>
      <Field aria-label="Fruit" clearable />
      <ComboboxContent>
        <ComboboxEmpty>No fruit</ComboboxEmpty>
        <ComboboxList>
          {(item) => {
            const val = typeof item === "string" ? item : item.value;
            return (
              <ComboboxItem key={val} value={val}>
                {val}
              </ComboboxItem>
            );
          }}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

const input = () => screen.getByRole("combobox", { name: "Fruit" });
const option = (name: string) => screen.getByRole("option", { name });
const tick = (ms = 50) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const fills = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-slot="combobox-selection-fill"]'));
const blockRects = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-slot="selection-fill"]')).map((el) => ({
    top: el.style.top,
    height: el.style.height,
  }));
const blockEdges = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-slot="selection-fill"]')).map((el) => {
    const top = Number.parseFloat(el.style.top);
    return { top, bottom: top + Number.parseFloat(el.style.height) };
  });
const span = (from: number, to: number) => ({
  top: `${rowTop(from)}px`,
  height: `${rowTop(to) + ROW.height - rowTop(from)}px`,
});
const chipMotion = (name: string) =>
  document
    .querySelector(`[data-slot="combobox-chip"][aria-label="${name}"]`)
    ?.closest<HTMLElement>('[data-slot="combobox-chip-motion"]') ?? null;
const checkPath = (name: string) =>
  option(name).querySelector('[data-slot="combobox-item-check"] path');
const hoverHighlight = () =>
  document.querySelector<HTMLElement>('[data-slot="fluid-hover-highlight"]');
const list = () => document.querySelector<HTMLElement>('[data-slot="combobox-list"]')!;

function openList() {
  act(() => {
    input().focus();
    fireEvent.keyDown(input(), { key: "ArrowDown" });
  });
  tick();
}

async function sampleFrames(seen: () => boolean, frames = 40) {
  for (let i = 0; i < frames; i++) {
    if (seen()) return true;
    await settle(16);
  }
  return false;
}

async function openListReal() {
  act(() => {
    input().focus();
    fireEvent.keyDown(input(), { key: "ArrowDown" });
  });
  await settle(50);
}

function type(text: string) {
  act(() => {
    fireEvent.change(input(), { target: { value: text } });
  });
  tick();
}

async function flushMicrotasks() {
  await act(async () => {
    await Promise.resolve();
  });
}

function key(k: string) {
  act(() => {
    fireEvent.keyDown(input(), { key: k });
  });
  tick(20);
}

describe("Combobox 行为（对标 fluid-functionalism）", () => {
  let restoreLayout: () => void;

  beforeEach(() => {
    useFakeMotionTimers();
    ensurePointerEvent();
    restoreLayout = mockRowLayout({ surfaceHeight: 140 });
  });

  afterEach(() => {
    cleanup();
    restoreLayout();
    useRealMotionTimers();
    vi.unstubAllGlobals();
  });

  it("C1 展开状态由 Combobox 持有：受控 open 时以外部状态为准", () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(<FruitCombobox open={false} onOpenChange={onOpenChange} />);
    openList();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(input().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("option")).toBeNull();
  });

  it("C2 单选点击后先停留确认再关闭，期间列表不被过滤", () => {
    const onValueChange = vi.fn<(value: string | string[]) => void>();
    render(<FruitCombobox onValueChange={onValueChange} />);
    openList();
    act(() => {
      fireEvent.click(option("Banana"));
    });
    expect(onValueChange).toHaveBeenCalledWith("Banana");
    tick(250);
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByRole("option")).toHaveLength(FRUITS.length);
    tick(100);
    expect(input().getAttribute("aria-expanded")).toBe("false");
  });

  it("C2 确认期间按 Esc 立即关闭", () => {
    render(<FruitCombobox />);
    openList();
    act(() => {
      fireEvent.click(option("Banana"));
    });
    key("Escape");
    expect(input().getAttribute("aria-expanded")).toBe("false");
  });

  it("C2 多选点击后保持打开", () => {
    render(<FruitCombobox multiple chips />);
    openList();
    act(() => {
      fireEvent.click(option("Banana"));
    });
    tick(400);
    expect(input().getAttribute("aria-expanded")).toBe("true");
  });

  it("C3/C6 键盘高亮驱动悬停底，输入框保持焦点并指向高亮行", () => {
    render(<FruitCombobox />);
    openList();
    key("ArrowDown");
    expect(document.activeElement).toBe(input());
    const highlighted = document.querySelector<HTMLElement>("[role=option][data-highlighted]")!;
    expect(input().getAttribute("aria-activedescendant")).toBe(highlighted.id);
    const index = screen.getAllByRole("option").indexOf(highlighted);
    expect(hoverHighlight()?.style.transform).toBe(rowTransform(index));
  });

  it("C3 指针在列表内时，自动高亮不抢走悬停底", () => {
    render(<FruitCombobox />);
    openList();
    act(() => {
      fireEvent.mouseEnter(list());
      fireEvent.mouseMove(option("Cherry"));
    });
    tick(20);
    expect(hoverHighlight()?.style.transform).toBe(rowTransform(2));
    type("a");
    expect(hoverHighlight()?.style.transform).not.toBe(rowTransform(0));
  });

  it("C4 打开即高亮第一行，过滤后跟随，Enter 选中", () => {
    const onValueChange = vi.fn<(value: string | string[]) => void>();
    render(<FruitCombobox onValueChange={onValueChange} />);
    openList();
    type("an");
    expect(option("Banana").hasAttribute("data-highlighted")).toBe(true);
    key("Enter");
    expect(onValueChange).toHaveBeenCalledWith("Banana");
  });

  it("C5 悬停底与选项位于同一个滚动视口内", () => {
    render(<FruitCombobox />);
    openList();
    const viewport = document.querySelector('[data-slot="scroll-area-viewport"]')!;
    expect(viewport.contains(list())).toBe(true);
    key("ArrowDown");
    expect(viewport.contains(hoverHighlight())).toBe(true);
  });

  it("C7 单选选中底贴在选中行，过滤后跟随该行新位置", () => {
    render(<FruitCombobox defaultValue="Cherry" />);
    openList();
    expect(fills()).toHaveLength(1);
    expect(fills()[0].style.transform).toBe(rowTransform(2));
    type("e");
    expect(fills()[0].style.transform).toBe(
      rowTransform(FRUITS.filter((f) => /e/i.test(f)).indexOf("Cherry"))
    );
  });

  it("C8 多选时相邻选中行合并为一块，不相邻为多块；新选中行补缝后合并", async () => {
    useRealMotionTimers();
    render(<FruitCombobox multiple chips defaultValue={["Apple", "Banana", "Date"]} />);
    await openListReal();
    expect(blockRects()).toEqual([span(0, 1), span(3, 3)]);
    act(() => {
      fireEvent.click(option("Cherry"));
    });
    const cherryMid = rowTop(2) + ROW.height / 2;
    const halvesMeet = await sampleFrames(() => {
      const [upper, lower] = blockEdges();
      return (
        !!lower &&
        Math.abs(upper.bottom - cherryMid) < 1 &&
        Math.abs(lower.top - cherryMid) < 1 &&
        lower.bottom === rowTop(3) + ROW.height
      );
    });
    expect(halvesMeet).toBe(true);
    await settle(500);
    expect(blockRects()).toEqual([span(0, 3)]);
  });

  it("C8 取消中间行时选中底一分为二", async () => {
    useRealMotionTimers();
    render(<FruitCombobox multiple chips defaultValue={["Apple", "Banana", "Cherry"]} />);
    await openListReal();
    expect(blockRects()).toEqual([span(0, 2)]);
    act(() => {
      fireEvent.click(option("Banana"));
    });
    const halvesGlide = await sampleFrames(() => {
      const [upper, lower] = blockEdges();
      return !!lower && upper.bottom > rowTop(0) + ROW.height && lower.top < rowTop(2);
    });
    expect(halvesGlide).toBe(true);
    await settle(500);
    expect(blockRects()).toEqual([span(0, 0), span(2, 2)]);
  });

  it("C9 输入过滤时选中底与悬停底直接到位，不做滑动；平时移动仍滑动", () => {
    render(<FruitCombobox defaultValue="Cherry" />);
    openList();
    for (let i = 0; i < FRUITS.length && !option("Date").hasAttribute("data-highlighted"); i++) {
      key("ArrowDown");
    }
    expect(hoverHighlight()?.style.transform).toBe(rowTransform(3));
    expect(hoverHighlight()?.className).toContain("transition-[transform");

    const seen = new Map<HTMLElement, string>();
    const moves: { slot: string; className: string }[] = [];
    const sample = () => {
      const els = [hoverHighlight(), ...fills()].filter((el): el is HTMLElement => el !== null);
      for (const el of els) {
        const prev = seen.get(el);
        if (prev !== undefined && prev !== el.style.transform) {
          moves.push({ slot: el.dataset.slot ?? "", className: el.className });
        }
        seen.set(el, el.style.transform);
      }
    };
    sample();
    act(() => {
      fireEvent.change(input(), { target: { value: "e" } });
    });
    for (let i = 0; i < 12; i++) {
      sample();
      tick(16);
    }
    sample();

    expect(moves.some((move) => move.slot === "fluid-hover-highlight")).toBe(true);
    for (const move of moves) expect(move.className).toContain("transition-none");
    expect(fills()[0].style.transform).toBe(rowTransform(1));
    expect(hoverHighlight()?.style.transform).toBe(rowTransform(0));
  });

  it("C10 关闭即清空覆盖层，重新打开不会从旧行滑入", () => {
    render(<FruitCombobox defaultValue="Date" />);
    openList();
    expect(fills()).toHaveLength(1);
    key("Escape");
    expect(fills()).toHaveLength(0);
  });

  it("C11 无匹配时浮层保持上一次的高度", async () => {
    render(<FruitCombobox />);
    openList();
    const popup = document.querySelector<HTMLElement>('[data-slot="combobox-popup"]')!;
    type("zzz");
    await flushMicrotasks();
    expect(screen.getByText("No fruit")).toBeTruthy();
    expect(popup.style.minHeight).toBe("140px");
    type("a");
    await flushMicrotasks();
    expect(popup.style.minHeight).toBe("");
  });

  it("C12 创建行：精确匹配时不出现；单选 onCreate 无返回时保留原选择", () => {
    const onValueChange = vi.fn<(value: string | string[]) => void>();
    const onCreate = vi.fn<(query: string) => void>();
    render(
      <FruitCombobox defaultValue="Apple" onCreate={onCreate} onValueChange={onValueChange} />
    );
    openList();
    type("banana");
    expect(screen.queryByRole("option", { name: /Create|创建/ })).toBeNull();
    type("Kiwi");
    const create = screen.getAllByRole("option").at(-1)!;
    expect(create.textContent).toContain("Kiwi");
    act(() => {
      fireEvent.click(create);
    });
    expect(onCreate).toHaveBeenCalledWith("Kiwi");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("C13 hideSelected 时已选项移出列表，全部选完显示 allSelected 文案", () => {
    render(
      <Combobox items={["Apple", "Banana"]} multiple hideSelected defaultValue={["Apple"]}>
        <ComboboxChips aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxEmpty allSelected="All picked">No fruit</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={String(item)} value={String(item)}>
                {String(item)}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );
    openList();
    expect(screen.queryByRole("option", { name: "Apple" })).toBeNull();
    act(() => {
      fireEvent.click(option("Banana"));
    });
    tick();
    expect(screen.getByText("All picked")).toBeTruthy();
  });

  it("C14 多选时未加载项的值保留在原位，新选择追加在后", () => {
    const onValueChange = vi.fn<(value: string | string[]) => void>();
    render(
      <FruitCombobox multiple chips value={["Ghost", "Apple"]} onValueChange={onValueChange} />
    );
    openList();
    act(() => {
      fireEvent.click(option("Cherry"));
    });
    expect(onValueChange).toHaveBeenLastCalledWith(["Ghost", "Apple", "Cherry"]);
  });

  it("C15 默认选中行直接显示完成的勾，新选中行从无到有描绘", async () => {
    useRealMotionTimers();
    render(<FruitCombobox multiple chips defaultValue={["Apple"]} />);
    await openListReal();
    expect(checkPath("Apple")?.getAttribute("stroke-dasharray")).toBe("1 1");
    act(() => {
      fireEvent.click(option("Date"));
    });
    expect(checkPath("Date")?.getAttribute("stroke-dasharray")).toBe("0 1");
    await settle(150);
    expect(checkPath("Date")?.getAttribute("stroke-dasharray")).toBe("1 1");
  });

  it("C15 取消选中时勾先回收再消失", async () => {
    useRealMotionTimers();
    render(<FruitCombobox multiple chips defaultValue={["Apple"]} />);
    await openListReal();
    act(() => {
      fireEvent.click(option("Apple"));
    });
    expect(checkPath("Apple")).not.toBeNull();
    await settle(150);
    expect(checkPath("Apple")).toBeNull();
  });

  it("C16 多选字段：有 chip 时隐藏占位，Backspace 删除最后一个，✕ 删除指定项", async () => {
    useRealMotionTimers();
    render(
      <Combobox items={FRUITS} multiple defaultValue={["Apple", "Banana"]}>
        <ComboboxChips aria-label="Fruit" placeholder="Pick" />
      </Combobox>
    );
    expect(input().getAttribute("placeholder")).toBeNull();
    act(() => {
      input().focus();
      fireEvent.keyDown(input(), { key: "Backspace" });
    });
    await settle(150);
    expect(screen.queryByRole("button", { name: /Banana/ })).toBeNull();
    const remove = screen.getByRole("button", { name: /Apple/ });
    act(() => {
      fireEvent.click(remove);
    });
    expect(input().getAttribute("placeholder")).toBe("Pick");
  });

  it("C16 已有 chip 直接显示，新 chip 淡入放大，移除的 chip 淡出后离开", async () => {
    useRealMotionTimers();
    render(<FruitCombobox multiple chips defaultValue={["Apple"]} />);
    expect(chipMotion("Apple")?.style.opacity).toBe("1");
    await openListReal();
    act(() => {
      fireEvent.click(option("Banana"));
    });
    expect(chipMotion("Banana")?.style.opacity).toBe("0");
    expect(chipMotion("Banana")?.style.transform).toContain("scale(0.9)");
    await settle(200);
    expect(chipMotion("Banana")?.style.opacity).toBe("1");
    act(() => {
      fireEvent.click(option("Apple"));
    });
    expect(chipMotion("Apple")?.getAttribute("aria-hidden")).toBe("true");
    await settle(200);
    expect(chipMotion("Apple")).toBeNull();
  });

  it("C16 chip 换行时字段高度弹簧过渡到新高度", async () => {
    useRealMotionTimers();
    const observers: Array<() => void> = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: () => void) {
          observers.push(cb);
        }
        observe() {}
        disconnect() {}
      }
    );
    render(<FruitCombobox multiple chips defaultValue={["Apple"]} />);
    const field = document.querySelector<HTMLElement>('[data-slot="combobox-chips"]')!;
    const rows = field.querySelector<HTMLElement>(":scope > div")!;
    let rowsHeight = 24;
    Object.defineProperty(rows, "offsetHeight", { configurable: true, get: () => rowsHeight });
    act(() => observers.at(-1)!());
    await settle(20);
    expect(field.style.height).toBe("38px");
    rowsHeight = 52;
    act(() => observers.at(-1)!());
    await settle(30);
    const mid = Number.parseFloat(field.style.height);
    expect(mid).toBeGreaterThan(38);
    expect(mid).toBeLessThan(66);
    await settle(300);
    expect(field.style.height).toBe("66px");
  });

  it("C17 清空按钮同时清除选择与搜索词", () => {
    const onValueChange = vi.fn<(value: string | string[]) => void>();
    render(<FruitCombobox defaultValue="Apple" onValueChange={onValueChange} />);
    const clear = document.querySelector<HTMLElement>('[data-slot="combobox-input-group"] button');
    act(() => {
      fireEvent.click(clear!);
    });
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect((input() as HTMLInputElement).value).toBe("");
  });

  it("C18 浮层以整个字段为锚点，护盾在字段处留洞", () => {
    render(<FruitCombobox />);
    openList();
    const shield = document.querySelector<HTMLElement>('[data-slot="popup-shield"]');
    expect(shield?.style.clipPath).toContain("evenodd");
    type("Ban");
    expect((input() as HTMLInputElement).value).toBe("Ban");
  });
});
