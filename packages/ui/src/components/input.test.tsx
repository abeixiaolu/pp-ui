import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState, type ChangeEvent } from "react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { ConfigProvider } from "../config/config-provider";
import { enUS } from "../config/locales";
import { Input } from "./input";
import { InputGroup, InputGroupInput } from "./input-group";

afterEach(() => {
  cleanup();
});

function classesOf(element: Element) {
  return element.className.split(/\s+/);
}

function ControlledInput() {
  const [value, setValue] = useState("草稿");
  return (
    <>
      <Input allowClear value={value} onChange={(event) => setValue(event.target.value)} />
      <output data-testid="value">{value}</output>
    </>
  );
}

describe("Input size", () => {
  it("maps sm/md/lg to the shared control heights and defaults to md", () => {
    const { rerender } = render(<Input data-testid="input" />);
    const input = screen.getByTestId("input") as HTMLInputElement;

    expect(input.getAttribute("data-size")).toBe("md");
    expect(classesOf(input)).toContain("h-control-md");

    rerender(<Input data-testid="input" size="sm" />);
    expect(input.getAttribute("data-size")).toBe("sm");
    expect(classesOf(input)).toContain("h-control-sm");

    rerender(<Input data-testid="input" size="lg" />);
    expect(input.getAttribute("data-size")).toBe("lg");
    expect(classesOf(input)).toContain("h-control-lg");
  });

  it("uses a disabled surface instead of relying on opacity", () => {
    render(<Input data-testid="input" disabled />);
    const classes = classesOf(screen.getByTestId("input"));

    expect(classes).toEqual(
      expect.arrayContaining(["disabled:bg-fill-quaternary", "disabled:text-tertiary"])
    );
    expect(classes).not.toContain("disabled:opacity-50");
  });
});

describe("Input variants", () => {
  it("defaults to outlined and keeps the existing outlined appearance", () => {
    render(<Input data-testid="input" />);
    const input = screen.getByTestId("input");
    const classes = classesOf(input);

    expect(input.getAttribute("data-variant")).toBe("outlined");
    expect(classes).toEqual(
      expect.arrayContaining(["border-default", "bg-transparent", "rounded-control"])
    );
  });

  it("maps every variant to its own shape classes", () => {
    const { rerender } = render(<Input data-testid="input" variant="filled" />);
    const input = screen.getByTestId("input") as HTMLInputElement;

    expect(input.getAttribute("data-variant")).toBe("filled");
    expect(classesOf(input)).toEqual(
      expect.arrayContaining([
        "border-transparent",
        "bg-fill-tertiary",
        "hover:bg-fill-secondary",
        "focus-visible:border-focus",
        "aria-invalid:border-error",
        "disabled:bg-fill-quaternary",
      ])
    );
    expect(classesOf(input)).not.toContain("border-default");

    rerender(<Input data-testid="input" variant="borderless" />);
    expect(input.getAttribute("data-variant")).toBe("borderless");
    expect(classesOf(input)).toEqual(
      expect.arrayContaining([
        "border-transparent",
        "bg-transparent",
        "shadow-none",
        "focus-visible:ring-3",
        "aria-invalid:ring-3",
        "disabled:bg-fill-quaternary",
      ])
    );

    rerender(<Input data-testid="input" variant="underlined" />);
    expect(input.getAttribute("data-variant")).toBe("underlined");
    expect(classesOf(input)).toEqual(
      expect.arrayContaining([
        "rounded-none",
        "border-x-0",
        "border-t-0",
        "border-b-default",
        "shadow-none",
        "aria-invalid:border-b-error",
        "disabled:bg-fill-quaternary",
      ])
    );
  });

  it("keeps height driven by size for every variant", () => {
    const variants = ["outlined", "filled", "borderless", "underlined"] as const;
    const sizes = [
      ["sm", "h-control-sm"],
      ["md", "h-control-md"],
      ["lg", "h-control-lg"],
    ] as const;
    const { rerender } = render(<Input data-testid="input" />);
    const input = screen.getByTestId("input");

    for (const variant of variants) {
      for (const [size, heightClass] of sizes) {
        rerender(<Input data-testid="input" variant={variant} size={size} />);
        expect(input.getAttribute("data-size")).toBe(size);
        expect(input.getAttribute("data-variant")).toBe(variant);
        expect(classesOf(input)).toContain(heightClass);
      }
    }
  });

  it("clears under the filled variant", () => {
    render(<Input variant="filled" allowClear defaultValue="草稿" />);
    const input = screen.getByRole("textbox") as HTMLInputElement;

    fireEvent.click(screen.getByRole("button", { name: "清空" }));

    expect(input.value).toBe("");
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });

  it("keeps allowClear usable in every variant", () => {
    const variants = ["outlined", "filled", "borderless", "underlined"] as const;

    for (const variant of variants) {
      const { unmount } = render(
        <Input variant={variant} allowClear defaultValue="草稿" aria-label={variant} />
      );
      const input = screen.getByRole("textbox", { name: variant }) as HTMLInputElement;

      fireEvent.click(screen.getByRole("button", { name: "清空" }));
      expect(input.value).toBe("");
      unmount();
    }
  });
});

describe("Input allowClear", () => {
  it("does not render a clear button by default", () => {
    render(<Input defaultValue="草稿" />);

    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });

  it("keeps a fixed-width input and its clear button aligned", () => {
    const { container } = render(<Input allowClear defaultValue="草稿" className="w-72" />);
    const wrapper = container.querySelector('[data-slot="input-wrapper"]') as Element;

    expect(classesOf(wrapper)).toContain("w-72");
    expect(classesOf(wrapper)).not.toContain("w-full");
  });

  it("appears with a value, clears the uncontrolled input and restores focus", () => {
    const onChange = vi.fn<(event: ChangeEvent<HTMLInputElement>) => void>();
    render(<Input allowClear defaultValue="草稿" onChange={onChange} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;

    expect(classesOf(input)).toContain("data-[size=md]:pr-8");

    const clear = screen.getByRole("button", { name: "清空" });
    fireEvent.click(clear);

    expect(input.value).toBe("");
    expect(document.activeElement).toBe(input);
    expect(onChange).toHaveBeenCalled();
    const lastCall = onChange.mock.calls.at(-1);
    if (!lastCall) {
      throw new Error("onChange was not called");
    }
    expect((lastCall[0].target as HTMLInputElement).value).toBe("");
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });

  it("notifies a controlled caller and lets it remove the button", () => {
    render(<ControlledInput />);
    fireEvent.click(screen.getByRole("button", { name: "清空" }));

    expect(screen.getByTestId("value").textContent).toBe("");
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });

  it("hides the button for empty, disabled and read-only inputs", () => {
    const { rerender } = render(<Input allowClear value="" onChange={() => {}} />);
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();

    rerender(<Input allowClear value="草稿" disabled onChange={() => {}} />);
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();

    rerender(<Input allowClear value="草稿" readOnly onChange={() => {}} />);
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });

  it("takes its accessible name from the active locale", () => {
    render(
      <ConfigProvider locale={enUS}>
        <Input allowClear defaultValue="Draft" />
      </ConfigProvider>
    );

    expect(screen.getByRole("button", { name: "Clear" })).toBeDefined();
  });
});

describe("InputGroup height", () => {
  it("defaults to the Input md height and follows the inner control size", () => {
    const { container, rerender } = render(
      <InputGroup>
        <InputGroupInput />
      </InputGroup>
    );
    const group = container.querySelector('[data-slot="input-group"]');
    const classes = classesOf(group as Element);

    expect(classes).toContain("h-control-md");
    expect(classes).not.toContain("h-9");
    expect(classes).toEqual(
      expect.arrayContaining([
        "has-[[data-slot=input-group-control][data-size=sm]]:h-control-sm",
        "has-[[data-slot=input-group-control][data-size=lg]]:h-control-lg",
      ])
    );

    rerender(
      <InputGroup>
        <InputGroupInput size="sm" />
      </InputGroup>
    );
    expect(
      container.querySelector('[data-slot="input-group-control"]')?.getAttribute("data-size")
    ).toBe("sm");
  });
});

describe("InputGroup variants", () => {
  it("applies the variant to the outer frame and keeps the inner control borderless", () => {
    const { container, rerender } = render(
      <InputGroup variant="filled">
        <InputGroupInput />
      </InputGroup>
    );
    const group = container.querySelector('[data-slot="input-group"]') as Element;
    const input = container.querySelector('[data-slot="input-group-control"]') as Element;

    expect(group.getAttribute("data-variant")).toBe("filled");
    expect(classesOf(group)).toEqual(
      expect.arrayContaining(["border-transparent", "bg-fill-tertiary", "hover:bg-fill-secondary"])
    );
    expect(classesOf(group)).not.toContain("border-default");
    expect(classesOf(input)).toContain("border-0");
    expect(classesOf(input)).not.toContain("border-default");
    expect(input.getAttribute("data-variant")).toBe("borderless");

    rerender(
      <InputGroup>
        <InputGroupInput />
      </InputGroup>
    );
    expect(group.getAttribute("data-variant")).toBe("outlined");
    expect(classesOf(group)).toContain("border-default");
  });
});
