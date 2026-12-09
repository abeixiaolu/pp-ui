import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { enUS } from "../../config/locales";
import { expectNoA11yViolations } from "../../test/a11y";
import { Input } from "./input";

afterEach(() => {
  cleanup();
});

describe("Input", () => {
  it("renders a textbox with placeholder and default size", () => {
    render(<Input aria-label="Name" placeholder="Please enter" className="custom-class" />);

    const input = screen.getByRole("textbox", { name: "Name" });
    const root = input.parentElement?.parentElement;
    expect(input.getAttribute("placeholder")).toBe("Please enter");
    expect(root?.className).toContain("custom-class");
    expect(root?.getAttribute("data-size")).toBe("md");
    expect(root?.getAttribute("data-variant")).toBe("outline");
  });

  it("inherits compact density from ConfigProvider", () => {
    render(
      <ConfigProvider density="compact">
        <Input aria-label="Compact" />
      </ConfigProvider>
    );

    expect(
      screen.getByRole("textbox", { name: "Compact" }).parentElement?.parentElement?.dataset.size
    ).toBe("sm");
  });

  it("forwards ref to the input element", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} aria-label="Ref" defaultValue="Text" />);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.value).toBe("Text");
  });

  it("shows a clear button while focused and clears the value", () => {
    const onValueChange = vi.fn<(value: string, details: unknown) => void>();
    render(<Input aria-label="Keyword" defaultValue="Text" onValueChange={onValueChange} />);

    const input = screen.getByRole("textbox", { name: "Keyword" });
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();

    fireEvent.focus(input);
    fireEvent.click(screen.getByRole("button", { name: "清空" }));

    expect(onValueChange).toHaveBeenCalledWith("", expect.anything());
    expect((input as HTMLInputElement).value).toBe("");
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });

  it("uses the locale label for the clear button", () => {
    render(
      <ConfigProvider locale={enUS}>
        <Input aria-label="Keyword" defaultValue="Text" />
      </ConfigProvider>
    );

    fireEvent.focus(screen.getByRole("textbox", { name: "Keyword" }));
    expect(screen.getByRole("button", { name: "Clear" }).tagName).toBe("BUTTON");
  });

  it("hides the clear button when allowClear is false or the field is disabled", () => {
    const { rerender } = render(
      <Input aria-label="Locked" defaultValue="Text" allowClear={false} />
    );
    fireEvent.focus(screen.getByRole("textbox", { name: "Locked" }));
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();

    rerender(<Input aria-label="Locked" defaultValue="Text" disabled />);
    const input = screen.getByRole("textbox", { name: "Locked" });
    expect(input.hasAttribute("disabled")).toBe(true);
    expect(input.parentElement?.parentElement?.hasAttribute("data-disabled")).toBe(true);
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });

  it("supports filled and borderless variants with data-variant", () => {
    render(
      <div>
        <Input aria-label="Filled field" variant="filled" />
        <Input aria-label="Borderless field" variant="borderless" />
      </div>
    );

    const filledRoot = screen.getByRole("textbox", { name: "Filled field" }).parentElement
      ?.parentElement;
    expect(filledRoot?.getAttribute("data-variant")).toBe("filled");
    expect(filledRoot?.className).toContain("bg-fill-normal");

    const borderlessRoot = screen.getByRole("textbox", { name: "Borderless field" }).parentElement
      ?.parentElement;
    expect(borderlessRoot?.getAttribute("data-variant")).toBe("borderless");
    expect(borderlessRoot?.className).toContain("bg-transparent");
    expect(borderlessRoot?.className).toContain("border-transparent");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Input aria-label="Name" placeholder="Please enter" />
        <Input aria-label="Filled" variant="filled" defaultValue="Text" />
        <Input aria-label="Borderless" variant="borderless" defaultValue="Text" />
        <Input aria-label="Disabled" defaultValue="Text" disabled />
      </div>
    );

    await expectNoA11yViolations(container);
  });
});
