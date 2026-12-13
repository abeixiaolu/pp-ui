import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vite-plus/test";

import { InputGroup, InputGroupAddon, InputGroupText, InputGroupTextarea } from "./input-group";
import { Textarea } from "./textarea";

afterEach(() => {
  cleanup();
});

function classesOf(element: Element) {
  return element.className.split(/\s+/);
}

function ControlledTextarea() {
  const [value, setValue] = useState("草稿");
  return (
    <>
      <Textarea
        showCount
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-label="受控"
      />
      <output data-testid="value">{value}</output>
    </>
  );
}

describe("Textarea variants", () => {
  it("defaults to outlined and keeps the existing outlined appearance", () => {
    render(<Textarea data-testid="textarea" />);
    const textarea = screen.getByTestId("textarea");
    const classes = classesOf(textarea);

    expect(textarea.getAttribute("data-variant")).toBe("outlined");
    expect(classes).toEqual(
      expect.arrayContaining([
        "border-default",
        "bg-transparent",
        "rounded-md",
        "min-h-16",
      ])
    );
    expect(classes).toContain("hover:border-primary-hover");
  });

  it("maps every variant to its own shape classes", () => {
    const { rerender } = render(<Textarea data-testid="textarea" variant="filled" />);
    const textarea = screen.getByTestId("textarea");

    expect(textarea.getAttribute("data-variant")).toBe("filled");
    expect(classesOf(textarea)).toEqual(
      expect.arrayContaining([
        "border-transparent",
        "bg-fill-tertiary",
        "hover:bg-fill-secondary",
        "focus-visible:border-focus",
        "aria-invalid:border-error",
        "disabled:bg-fill-quaternary",
      ])
    );
    expect(classesOf(textarea)).not.toContain("border-default");

    rerender(<Textarea data-testid="textarea" variant="borderless" />);
    expect(textarea.getAttribute("data-variant")).toBe("borderless");
    expect(classesOf(textarea)).toEqual(
      expect.arrayContaining([
        "border-transparent",
        "bg-transparent",
        "shadow-none",
        "focus-visible:ring-3",
        "aria-invalid:ring-3",
        "disabled:bg-fill-quaternary",
      ])
    );

    rerender(<Textarea data-testid="textarea" variant="underlined" />);
    expect(textarea.getAttribute("data-variant")).toBe("underlined");
    expect(classesOf(textarea)).toEqual(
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

  it("uses a disabled surface instead of relying on opacity", () => {
    render(<Textarea data-testid="textarea" disabled />);
    const classes = classesOf(screen.getByTestId("textarea"));

    expect(classes).toEqual(
      expect.arrayContaining(["disabled:bg-fill-quaternary", "disabled:text-tertiary"])
    );
    expect(classes).not.toContain("disabled:opacity-50");
  });
});

describe("Textarea showCount", () => {
  it("is off by default and does not render a count", () => {
    render(<Textarea defaultValue="hello" aria-label="备注" />);

    expect(document.querySelector('[data-slot="textarea-count"]')).toBeNull();
  });

  it("shows the current length without maxLength", () => {
    render(<Textarea showCount defaultValue="你好" aria-label="备注" />);

    expect(screen.getByText("2")).toBeTruthy();
  });

  it("shows current / maxLength when maxLength is set", () => {
    render(<Textarea showCount maxLength={100} defaultValue="Palm" aria-label="备注" />);

    expect(screen.getByText("4 / 100")).toBeTruthy();
  });

  it("updates the count while typing in uncontrolled mode", () => {
    render(<Textarea showCount maxLength={20} aria-label="备注" />);
    const textarea = screen.getByRole("textbox", { name: "备注" });

    expect(screen.getByText("0 / 20")).toBeTruthy();

    fireEvent.change(textarea, { target: { value: "abc" } });

    expect(screen.getByText("3 / 20")).toBeTruthy();
  });

  it("updates the count in controlled mode", () => {
    render(<ControlledTextarea />);

    expect(screen.getByText("2")).toBeTruthy();

    fireEvent.change(screen.getByRole("textbox", { name: "受控" }), {
      target: { value: "更新后的文案" },
    });

    expect(screen.getByTestId("value").textContent).toBe("更新后的文案");
    expect(screen.getByText("6")).toBeTruthy();
  });

  it("does not render a clear button", () => {
    render(<Textarea showCount defaultValue="草稿" aria-label="备注" />);

    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("InputGroupTextarea", () => {
  it("follows the group frame and keeps showCount outside the clipped frame", () => {
    const { container } = render(
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>备注</InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea showCount maxLength={50} defaultValue="hi" aria-label="组合" />
      </InputGroup>
    );

    const group = container.querySelector('[data-slot="input-group"]') as Element;
    const control = container.querySelector('[data-slot="input-group-control"]') as Element;
    const count = container.querySelector('[data-slot="textarea-count"]') as Element;

    expect(classesOf(group)).toContain("overflow-visible");
    expect(classesOf(control)).toEqual(
      expect.arrayContaining(["border-0", "bg-transparent", "disabled:bg-transparent"])
    );
    expect(classesOf(control)).not.toContain("disabled:opacity-50");
    expect(count.textContent).toBe("2 / 50");
    expect(classesOf(count)).toEqual(
      expect.arrayContaining([
        "in-data-[slot=input-group]:absolute",
        "in-data-[slot=input-group]:top-full",
      ])
    );
  });
});
