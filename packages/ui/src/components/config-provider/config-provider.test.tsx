import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider, useConfig } from "./config-provider";
import { useLocale } from "../../config/config-provider";
import { enUS } from "../../config/locales";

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
