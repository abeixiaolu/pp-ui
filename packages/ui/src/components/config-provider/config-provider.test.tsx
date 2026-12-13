import { cleanup, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider, useConfig, useLocale } from "./config-provider";
import { enUS } from "../../config/locales";
import { IconSlot } from "../../config/icon-context";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { Input } from "../input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select";
import { Switch } from "../switch";
import { Textarea } from "../textarea";

const toBody = () => document.body;
const toDocumentElement = () => document.documentElement;

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.removeAttribute("data-pp-shape");
  document.documentElement.removeAttribute("data-pp-reduced-motion");
  document.documentElement.style.removeProperty("--primary");
});

function SizeReader({ id }: { id: string }) {
  const { size, disabled } = useConfig();
  return (
    <span data-testid={id} data-size={size} data-disabled={String(disabled)}>
      {size}:{String(disabled)}
    </span>
  );
}

function PopupProbe({ expected }: { expected: (triggerNode?: HTMLElement) => HTMLElement }) {
  const { getPopupContainer } = useConfig();
  return (
    <span data-testid="popup" data-match={String(getPopupContainer === expected)}>
      {typeof getPopupContainer}
    </span>
  );
}

function LocaleProbe() {
  const locale = useLocale();
  return <span data-testid="locale">{locale.code}</span>;
}

describe("ConfigProvider defaults", () => {
  it("defaults size to md and disabled to false without a provider", () => {
    render(<SizeReader id="reader" />);
    expect(screen.getByTestId("reader").getAttribute("data-size")).toBe("md");
    expect(screen.getByTestId("reader").getAttribute("data-disabled")).toBe("false");
  });
});

describe("ConfigProvider nested inheritance", () => {
  it("inner overrides only size while inheriting disabled from the outer provider", () => {
    render(
      <ConfigProvider size="lg" disabled>
        <SizeReader id="outer" />
        <ConfigProvider size="sm">
          <SizeReader id="inner" />
        </ConfigProvider>
      </ConfigProvider>
    );

    expect(screen.getByTestId("outer").getAttribute("data-size")).toBe("lg");
    expect(screen.getByTestId("outer").getAttribute("data-disabled")).toBe("true");

    expect(screen.getByTestId("inner").getAttribute("data-size")).toBe("sm");
    expect(screen.getByTestId("inner").getAttribute("data-disabled")).toBe("true");
  });

  it("inherits getPopupContainer and can be overridden by an inner provider", () => {
    const outerContainer = toBody;
    const innerContainer = toDocumentElement;

    render(
      <ConfigProvider getPopupContainer={outerContainer}>
        <PopupProbe expected={outerContainer} />
        <ConfigProvider getPopupContainer={innerContainer}>
          <PopupProbe expected={innerContainer} />
        </ConfigProvider>
      </ConfigProvider>
    );

    const probes = screen.getAllByTestId("popup");
    expect(probes[0].getAttribute("data-match")).toBe("true");
    expect(probes[1].getAttribute("data-match")).toBe("true");
  });
});

describe("ConfigProvider visual scoping", () => {
  it("applies shape, dark theme and primaryColor to a scoped display:contents wrapper only", () => {
    const { container } = render(
      <div data-testid="outside">
        <ConfigProvider shape="pill" theme="dark" primaryColor="#1677ff">
          <span data-testid="child">content</span>
        </ConfigProvider>
      </div>
    );

    const wrapper = screen.getByTestId("child").parentElement as HTMLElement;
    expect(wrapper.style.display).toBe("contents");
    expect(wrapper.getAttribute("data-pp-shape")).toBe("pill");
    expect(wrapper.getAttribute("data-theme")).toBe("dark");
    expect(wrapper.classList.contains("dark")).toBe(true);
    expect(wrapper.style.getPropertyValue("--primary")).toBe("#1677ff");

    // 不污染外层与 documentElement。
    const outside = screen.getByTestId("outside");
    expect(outside.hasAttribute("data-pp-shape")).toBe(false);
    expect(document.documentElement.getAttribute("data-pp-shape")).toBeNull();
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe("");

    // 每个视觉 prop 各自独立挂载。
    expect(container.querySelectorAll("[data-pp-shape='pill']")).toHaveLength(1);
  });

  it("maps theme=light to data-theme=light and class light", () => {
    render(
      <ConfigProvider theme="light">
        <span data-testid="child" />
      </ConfigProvider>
    );
    const wrapper = screen.getByTestId("child").parentElement as HTMLElement;
    expect(wrapper.getAttribute("data-theme")).toBe("light");
    expect(wrapper.classList.contains("light")).toBe(true);
  });

  it("mounts data-pp-reduced-motion when reducedMotion is true", () => {
    render(
      <ConfigProvider reducedMotion>
        <span data-testid="child" />
      </ConfigProvider>
    );
    const wrapper = screen.getByTestId("child").parentElement as HTMLElement;
    expect(wrapper.getAttribute("data-pp-reduced-motion")).toBe("true");
  });

  it("does not wrap children in an extra DOM node when no visual prop is passed", () => {
    const { container } = render(
      <ConfigProvider size="lg">
        <span data-testid="child">content</span>
      </ConfigProvider>
    );

    // 只有 children 本身，没有额外的包裹 div。
    expect(container.querySelector("div")).toBeNull();
    expect(screen.getByTestId("child").parentElement).toBe(container);
  });

  it("keeps the context value referentially stable across unrelated rerenders", () => {
    const seen: unknown[] = [];
    function Recorder() {
      const config = useConfig();
      seen.push(config);
      return <span data-testid="rec" />;
    }
    const { rerender } = render(
      <ConfigProvider size="lg">
        <Recorder />
      </ConfigProvider>
    );
    const first = seen.at(-1);
    rerender(
      <ConfigProvider size="lg">
        <Recorder />
      </ConfigProvider>
    );
    expect(seen.at(-1)).toBe(first);
    expect(vi.isMockFunction(first)).toBe(false);
  });
});

describe("ConfigProvider locale bridging", () => {
  it("feeds the locale to built-in components that read useLocale", () => {
    render(
      <ConfigProvider locale={enUS}>
        <LocaleProbe />
      </ConfigProvider>
    );
    expect(screen.getByTestId("locale").textContent).toBe("en-US");
  });
});

function slot(container: HTMLElement, name: string): HTMLElement {
  const el = container.querySelector<HTMLElement>(`[data-slot="${name}"]`);
  if (!el) throw new Error(`missing [data-slot=${name}]`);
  return el;
}

/** Base UI primitives express disabled via `data-disabled` / `aria-disabled`, native controls via `disabled`. */
function isDisabled(el: HTMLElement): boolean {
  return (
    el.hasAttribute("disabled") ||
    el.hasAttribute("data-disabled") ||
    el.getAttribute("aria-disabled") === "true"
  );
}

describe("ConfigProvider propagates size and disabled to controls", () => {
  it("drives size/disabled on Button, Input, Textarea, Checkbox and Switch", () => {
    const { container } = render(
      <ConfigProvider size="sm" disabled>
        <Button>B</Button>
        <Input aria-label="i" />
        <Textarea aria-label="t" />
        <Checkbox aria-label="c" />
        <Switch aria-label="s" />
      </ConfigProvider>
    );

    const button = slot(container, "button");
    expect(button.getAttribute("data-size")).toBe("sm");
    expect((button as HTMLButtonElement).disabled).toBe(true);

    const input = slot(container, "input");
    expect(input.getAttribute("data-size")).toBe("sm");
    expect((input as HTMLInputElement).disabled).toBe(true);

    const textarea = slot(container, "textarea");
    expect(textarea.getAttribute("data-size")).toBe("sm");
    expect((textarea as HTMLTextAreaElement).disabled).toBe(true);

    const checkbox = slot(container, "checkbox");
    expect(checkbox.getAttribute("data-size")).toBe("sm");
    expect(isDisabled(checkbox)).toBe(true);

    const sw = slot(container, "switch");
    expect(sw.getAttribute("data-size")).toBe("sm");
    expect(isDisabled(sw)).toBe(true);
  });

  it("drives size/disabled on the Select trigger", () => {
    const { container } = render(
      <ConfigProvider size="sm" disabled>
        <Select>
          <SelectTrigger aria-label="fruit">
            <SelectValue placeholder="Pick" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
          </SelectContent>
        </Select>
      </ConfigProvider>
    );
    const trigger = slot(container, "select-trigger");
    expect(trigger.getAttribute("data-size")).toBe("sm");
    expect(isDisabled(trigger)).toBe(true);
  });

  it("lets an explicit size/disabled prop override the provider", () => {
    const { container } = render(
      <ConfigProvider size="sm" disabled>
        <Button size="lg" disabled={false}>
          B
        </Button>
        <Input size="lg" disabled={false} aria-label="i" />
      </ConfigProvider>
    );

    const button = slot(container, "button");
    expect(button.getAttribute("data-size")).toBe("lg");
    expect((button as HTMLButtonElement).disabled).toBe(false);

    const input = slot(container, "input");
    expect(input.getAttribute("data-size")).toBe("lg");
    expect((input as HTMLInputElement).disabled).toBe(false);
  });
});

function CustomSearch(props: ComponentProps<"svg">) {
  return <svg data-custom="config-search" {...props} />;
}

describe("ConfigProvider icon overrides", () => {
  it("applies icon slot overrides through the single provider", () => {
    render(
      <ConfigProvider icons={{ search: CustomSearch }}>
        <IconSlot name="search" data-testid="search-icon" />
      </ConfigProvider>
    );
    expect(screen.getByTestId("search-icon").getAttribute("data-custom")).toBe("config-search");
  });
});
